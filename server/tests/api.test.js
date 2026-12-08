const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const ExcelJS = require('exceljs');

// Configure required env variables before importing app/config
process.env.NODE_ENV = 'test';
process.env.PORT = '5055';
process.env.MONGODB_URI = 'mongodb://localhost:27017/cec2001_test';
process.env.FACULTY_PIN = 'SuperSecretFacultyPin2026!';
process.env.EXAM_DURATION_MINUTES = '20';
process.env.SUBMISSION_GRACE_MINUTES = '2';

const request = require('supertest');
const { createApp } = require('../src/app');
const {
  QUESTION_BANK,
  TOTAL_QUESTIONS,
  getPublicQuestions,
} = require('../src/constants/questionBank');
const { evaluateSubmission } = require('../src/services/gradingService');
const { buildResultsWorkbook } = require('../src/services/excelExportService');
const { Attempt, ATTEMPT_STATUS } = require('../src/models/Attempt');
const { Result } = require('../src/models/Result');

const EXPECTED_ANSWER_KEY = {
  1: 'A',
  2: 'B',
  3: 'C',
  4: 'B',
  5: 'D',
  6: 'C',
  7: 'A',
  8: 'B',
  9: 'A',
  10: 'B',
  11: 'B',
  12: 'C',
  13: 'A',
  14: 'B',
  15: 'C',
  16: 'A',
  17: 'C',
  18: 'B',
  19: 'C',
  20: 'A',
};

describe('Question Bank & Security Sanitization', () => {
  it('contains 20 questions with exact mandatory answer key alignment', () => {
    assert.equal(TOTAL_QUESTIONS, 20);
    assert.equal(QUESTION_BANK.length, 20);

    for (const q of QUESTION_BANK) {
      assert.equal(q.correctOption, EXPECTED_ANSWER_KEY[q.id]);
      assert.ok(q.explanation && q.explanation.length > 10);
      assert.deepEqual(Object.keys(q.options), ['A', 'B', 'C', 'D']);
    }

    const mod1 = QUESTION_BANK.filter((q) => q.id <= 10);
    const mod2 = QUESTION_BANK.filter((q) => q.id > 10);
    assert.ok(mod1.every((q) => q.module.includes('Module 1')));
    assert.ok(mod2.every((q) => q.module.includes('Module 2')));
  });

  it('strips correctOption and explanation from public questions', () => {
    const publicQuestions = getPublicQuestions();
    assert.equal(publicQuestions.length, 20);

    for (const q of publicQuestions) {
      assert.equal('correctOption' in q, false);
      assert.equal('explanation' in q, false);
      assert.deepEqual(Object.keys(q).sort(), ['id', 'module', 'options', 'question']);
    }
  });
});

describe('Grading & Excel Export Services', () => {
  it('grades full, partial, and empty submissions accurately', () => {
    const allCorrect = {};
    for (const [id, opt] of Object.entries(EXPECTED_ANSWER_KEY)) {
      allCorrect[id] = opt;
    }

    const full = evaluateSubmission(allCorrect);
    assert.equal(full.marks, 20);
    assert.equal(full.totalMarks, 20);
    assert.equal(full.percentage, 100);
    assert.equal(full.attemptedCount, 20);
    assert.equal(full.review.length, 20);

    const partial = evaluateSubmission({
      1: 'A', // correct
      2: 'B', // correct
      3: 'A', // wrong (correct is C)
    });
    assert.equal(partial.marks, 2);
    assert.equal(partial.percentage, 10);
    assert.equal(partial.attemptedCount, 3);
    assert.equal(partial.review[2].isCorrect, false);
    assert.equal(partial.review[2].correctOption, 'C');
    assert.equal(partial.review[3].selectedOption, null);

    const empty = evaluateSubmission({});
    assert.equal(empty.marks, 0);
    assert.equal(empty.percentage, 0);
    assert.equal(empty.attemptedCount, 0);
  });

  it('builds a valid .xlsx workbook with required headers and rows', async () => {
    const submittedAt = new Date('2026-12-08T08:00:00.000Z');
    const workbook = buildResultsWorkbook([
      {
        submittedAt,
        fullName: 'Aarav Sharma',
        registrationNumber: '23BCE1042',
        email: 'aarav@example.edu',
        marks: 18,
        percentage: 90,
        attemptedCount: 20,
      },
    ]);

    const buffer = await workbook.xlsx.writeBuffer();
    const parsed = new ExcelJS.Workbook();
    await parsed.xlsx.load(buffer);

    const sheet = parsed.getWorksheet('CEC2001 Results');
    assert.ok(sheet);
    const headers = sheet.getRow(1).values.slice(1);
    assert.deepEqual(headers, [
      'Submission Time',
      'Full Name',
      'Registration Number',
      'Email',
      'Marks',
      'Percentage',
      'Attempted Count',
    ]);

    const rowValues = sheet.getRow(2).values.slice(1);
    assert.deepEqual(rowValues, [
      submittedAt.toISOString(),
      'Aarav Sharma',
      '23BCE1042',
      'aarav@example.edu',
      18,
      90,
      20,
    ]);
  });
});

describe('REST API Endpoints (Mocked Mongoose Store)', () => {
  let app;
  let attemptsStore;
  let resultsStore;

  const originalMethods = {
    attemptCreate: Attempt.create,
    attemptFindOne: Attempt.findOne,
    attemptFindOneAndUpdate: Attempt.findOneAndUpdate,
    attemptUpdateOne: Attempt.updateOne,
    resultCreate: Result.create,
    resultFind: Result.find,
  };

  beforeEach(() => {
    app = createApp();
    attemptsStore = new Map();
    resultsStore = [];

    Attempt.create = async (doc) => {
      const stored = {
        _id: `attempt_${attemptsStore.size + 1}`,
        ...doc,
      };
      attemptsStore.set(doc.attemptToken, stored);
      return stored;
    };

    Attempt.findOne = async ({ attemptToken }) => {
      return attemptsStore.get(attemptToken) || null;
    };

    Attempt.findOneAndUpdate = async (filter, update) => {
      for (const attempt of attemptsStore.values()) {
        if (attempt._id === filter._id && attempt.status === filter.status) {
          Object.assign(attempt, update.$set);
          return attempt;
        }
      }
      return null;
    };

    Attempt.updateOne = async (filter, update) => {
      for (const attempt of attemptsStore.values()) {
        if (attempt._id === filter._id && attempt.status === filter.status) {
          Object.assign(attempt, update.$set);
          return { modifiedCount: 1 };
        }
      }
      return { modifiedCount: 0 };
    };

    Result.create = async (doc) => {
      const stored = { _id: `result_${resultsStore.length + 1}`, ...doc };
      resultsStore.push(stored);
      return stored;
    };

    Result.find = () => ({
      select() {
        return this;
      },
      sort(sortObj) {
        const dir = sortObj.submittedAt === -1 ? -1 : 1;
        this._sorted = [...resultsStore].sort(
          (a, b) => (new Date(a.submittedAt) - new Date(b.submittedAt)) * dir
        );
        return this;
      },
      async lean() {
        return this._sorted || [...resultsStore];
      },
    });
  });

  afterEach(() => {
    Attempt.create = originalMethods.attemptCreate;
    Attempt.findOne = originalMethods.attemptFindOne;
    Attempt.findOneAndUpdate = originalMethods.attemptFindOneAndUpdate;
    Attempt.updateOne = originalMethods.attemptUpdateOne;
    Result.create = originalMethods.resultCreate;
    Result.find = originalMethods.resultFind;
  });

  it('GET /api/health returns status ok', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.ok(res.body.timestamp);
  });

  it('POST /api/exam/start validates input and strips answers/explanations', async () => {
    const badRes = await request(app).post('/api/exam/start').send({
      fullName: '',
      registrationNumber: '23BCE1001',
      email: 'not-an-email',
    });
    assert.equal(badRes.status, 400);
    assert.equal(badRes.body.success, false);
    assert.ok(Array.isArray(badRes.body.errors));

    const res = await request(app).post('/api/exam/start').send({
      fullName: '  Priya Nair  ',
      registrationNumber: ' 23BCE1001 ',
      email: 'PRIYA@Example.edu',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.durationMinutes, 20);
    assert.ok(res.body.data.attemptToken);
    assert.equal(res.body.data.questions.length, 20);

    for (const q of res.body.data.questions) {
      assert.equal('correctOption' in q, false);
      assert.equal('explanation' in q, false);
    }
  });

  it('POST /api/exam/submit grades answers, blocks duplicates, and enforces timer', async () => {
    const startRes = await request(app).post('/api/exam/start').send({
      fullName: 'Rohan Mehta',
      registrationNumber: '23BCE1022',
      email: 'rohan@example.edu',
    });
    const { attemptToken } = startRes.body.data;

    // Invalid questionId rejected
    const invalidAns = await request(app)
      .post('/api/exam/submit')
      .send({ attemptToken, answers: { 99: 'A' } });
    assert.equal(invalidAns.status, 400);

    // Valid submission
    const submitRes = await request(app)
      .post('/api/exam/submit')
      .send({
        attemptToken,
        answers: {
          1: 'A',
          2: 'B',
          3: 'C',
          4: 'A', // wrong
        },
      });

    assert.equal(submitRes.status, 200);
    assert.equal(submitRes.body.success, true);
    assert.equal(submitRes.body.data.marks, 3);
    assert.equal(submitRes.body.data.totalMarks, 20);
    assert.equal(submitRes.body.data.percentage, 15);
    assert.equal(submitRes.body.data.attemptedCount, 4);
    assert.equal(submitRes.body.data.review.length, 20);
    assert.ok(submitRes.body.data.review[0].explanation);

    // Duplicate submission rejected with 409
    const dupRes = await request(app)
      .post('/api/exam/submit')
      .send({ attemptToken, answers: { 1: 'A' } });
    assert.equal(dupRes.status, 409);

    // Unknown token returns 404
    const missingRes = await request(app)
      .post('/api/exam/submit')
      .send({
        attemptToken: '00000000-0000-4000-8000-000000000000',
        answers: {},
      });
    assert.equal(missingRes.status, 404);

    // Expired attempt (> 22 min) rejected with 400 and marked EXPIRED
    const lateStart = await request(app).post('/api/exam/start').send({
      fullName: 'Late Student',
      registrationNumber: '23BCE1099',
      email: 'late@example.edu',
    });
    const lateToken = lateStart.body.data.attemptToken;
    const storedAttempt = attemptsStore.get(lateToken);
    storedAttempt.startedAt = new Date(Date.now() - 23 * 60 * 1000);

    const lateSubmit = await request(app)
      .post('/api/exam/submit')
      .send({ attemptToken: lateToken, answers: { 1: 'A' } });
    assert.equal(lateSubmit.status, 400);
    assert.equal(storedAttempt.status, ATTEMPT_STATUS.EXPIRED);
  });

  it('Faculty endpoints enforce PIN auth, return stats, and stream valid xlsx export', async () => {
    // Unauthorized checks
    const noPin = await request(app).post('/api/faculty/verify');
    assert.equal(noPin.status, 401);

    const wrongPin = await request(app)
      .get('/api/faculty/results')
      .set('x-faculty-pin', 'wrong-pin');
    assert.equal(wrongPin.status, 401);

    // Valid verify
    const verifyRes = await request(app)
      .post('/api/faculty/verify')
      .set('x-faculty-pin', process.env.FACULTY_PIN);
    assert.equal(verifyRes.status, 200);
    assert.deepEqual(verifyRes.body, { success: true, message: 'PIN verified' });

    // Seed two results via exam flow
    const s1 = await request(app).post('/api/exam/start').send({
      fullName: 'Student One',
      registrationNumber: 'REG001',
      email: 's1@example.edu',
    });
    await request(app)
      .post('/api/exam/submit')
      .send({
        attemptToken: s1.body.data.attemptToken,
        answers: { 1: 'A', 2: 'B' },
      });

    const s2 = await request(app).post('/api/exam/start').send({
      fullName: 'Student Two',
      registrationNumber: 'REG002',
      email: 's2@example.edu',
    });
    await request(app)
      .post('/api/exam/submit')
      .send({
        attemptToken: s2.body.data.attemptToken,
        answers: { 1: 'A', 2: 'B', 3: 'C', 4: 'B' },
      });

    // Get results
    const resultsRes = await request(app)
      .get('/api/faculty/results')
      .set('x-faculty-pin', process.env.FACULTY_PIN);
    assert.equal(resultsRes.status, 200);
    assert.deepEqual(resultsRes.body.data.stats, {
      totalAttempts: 2,
      averageScore: 3,
      highestScore: 4,
    });
    assert.equal(resultsRes.body.data.results.length, 2);

    // Export Excel
    const exportRes = await request(app)
      .get('/api/faculty/export')
      .set('x-faculty-pin', process.env.FACULTY_PIN)
      .buffer(true)
      .parse((res, callback) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => callback(null, Buffer.concat(chunks)));
      });

    assert.equal(exportRes.status, 200);
    assert.equal(
      exportRes.headers['content-type'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    assert.match(
      exportRes.headers['content-disposition'],
      /^attachment; filename="CEC2001_MCQ_Results_.*\.xlsx"$/
    );

    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(exportRes.body);
    const worksheet = workbook.getWorksheet('CEC2001 Results');
    assert.ok(worksheet);
    assert.equal(worksheet.rowCount, 3); // header + 2 results
  });
});
