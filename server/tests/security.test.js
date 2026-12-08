const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

process.env.NODE_ENV = 'test';
process.env.PORT = '5056';
process.env.MONGODB_URI = 'mongodb://localhost:27017/cec2001_test';
process.env.FACULTY_PIN = 'TestPin9876!';
process.env.CORS_ORIGIN = 'https://portal.example.edu';
process.env.EXAM_DURATION_MINUTES = '20';
process.env.SUBMISSION_GRACE_MINUTES = '2';

const request = require('supertest');
const { validateEnv } = require('../src/config/env');
const { Attempt, ATTEMPT_STATUS } = require('../src/models/Attempt');
const { Result } = require('../src/models/Result');
const { createApp } = require('../src/app');

describe('Environment & Mongoose Schema Validation', () => {
  it('validateEnv applies defaults and rejects missing required variables', () => {
    assert.throws(
      () => validateEnv({}),
      /Environment configuration error/
    );

    assert.throws(
      () =>
        validateEnv({
          MONGODB_URI: 'mongodb://localhost:27017/db',
          FACULTY_PIN: '123', // too short (< 4)
        }),
      /FACULTY_PIN/
    );

    const parsed = validateEnv({
      MONGODB_URI: 'mongodb://localhost:27017/db',
      FACULTY_PIN: '1234',
    });
    assert.equal(parsed.PORT, 5000);
    assert.equal(parsed.CORS_ORIGIN, '*');
    assert.equal(parsed.EXAM_DURATION_MINUTES, 20);
    assert.equal(parsed.SUBMISSION_GRACE_MINUTES, 2);
  });

  it('validates Attempt Mongoose schema constraints and defaults', () => {
    const validAttempt = new Attempt({
      attemptToken: '550e8400-e29b-41d4-a716-446655440000',
      fullName: '  Ananya Rao  ',
      registrationNumber: ' 23BCE1010 ',
      email: '  ANANYA@University.EDU ',
    });

    assert.equal(validAttempt.validateSync(), undefined);
    assert.equal(validAttempt.fullName, 'Ananya Rao');
    assert.equal(validAttempt.registrationNumber, '23BCE1010');
    assert.equal(validAttempt.email, 'ananya@university.edu');
    assert.equal(validAttempt.status, ATTEMPT_STATUS.IN_PROGRESS);
    assert.equal(validAttempt.submittedAt, null);
    assert.ok(validAttempt.startedAt instanceof Date);

    const invalidAttempt = new Attempt({
      attemptToken: 'abc',
      status: 'INVALID_STATUS',
    });
    const err = invalidAttempt.validateSync();
    assert.ok(err);
    assert.ok(err.errors.fullName);
    assert.ok(err.errors.status);
  });

  it('validates Result Mongoose schema constraints and bounds', () => {
    const validResult = new Result({
      attemptId: '507f1f77bcf86cd799439011',
      fullName: 'Ananya Rao',
      registrationNumber: '23BCE1010',
      email: 'ananya@university.edu',
      marks: 19,
      percentage: 95,
      attemptedCount: 20,
      submittedAt: new Date(),
      answers: [
        {
          questionId: 1,
          selectedOption: 'A',
          correctOption: 'A',
          isCorrect: true,
        },
      ],
    });
    assert.equal(validResult.validateSync(), undefined);
    assert.equal(validResult.totalMarks, 20);

    const outOfBoundsResult = new Result({
      attemptId: '507f1f77bcf86cd799439011',
      fullName: 'Ananya Rao',
      registrationNumber: '23BCE1010',
      email: 'ananya@university.edu',
      marks: 25,
      percentage: 125,
      attemptedCount: 21,
      submittedAt: new Date(),
    });
    const err = outOfBoundsResult.validateSync();
    assert.ok(err);
    assert.ok(err.errors.marks);
    assert.ok(err.errors.percentage);
    assert.ok(err.errors.attemptedCount);
  });
});

describe('Security Headers, Error Handling, Live HTTP & Rate Limiting', () => {
  it('sets Helmet and CORS headers, handles 404 and malformed JSON cleanly', async () => {
    const app = createApp();

    const health = await request(app)
      .get('/api/health')
      .set('Origin', 'https://portal.example.edu');
    assert.equal(health.status, 200);
    assert.equal(health.headers['access-control-allow-origin'], 'https://portal.example.edu');
    assert.ok(health.headers['x-content-type-options']);

    const notFound = await request(app).get('/api/does-not-exist');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);

    const badJson = await request(app)
      .post('/api/exam/start')
      .set('Content-Type', 'application/json')
      .send('{"fullName": "broken json"');
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.success, false);
    assert.match(badJson.body.message, /Malformed JSON/);
  });

  it('serves live HTTP requests over a bound socket and returns empty faculty stats cleanly', async () => {
    const origFind = Result.find;
    Result.find = () => ({
      select() {
        return this;
      },
      sort() {
        return this;
      },
      async lean() {
        return [];
      },
    });

    const app = createApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

    try {
      const { port } = server.address();
      const baseUrl = `http://127.0.0.1:${port}`;

      const healthRes = await fetch(`${baseUrl}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthBody = await healthRes.json();
      assert.equal(healthBody.status, 'ok');

      const resultsRes = await fetch(`${baseUrl}/api/faculty/results`, {
        headers: { 'x-faculty-pin': process.env.FACULTY_PIN },
      });
      assert.equal(resultsRes.status, 200);
      const resultsBody = await resultsRes.json();
      assert.deepEqual(resultsBody.data.stats, {
        totalAttempts: 0,
        averageScore: 0,
        highestScore: 0,
      });
      assert.deepEqual(resultsBody.data.results, []);
    } finally {
      Result.find = origFind;
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('rate-limits /api/faculty/* after exceeding 20 requests', async () => {
    const app = createApp();
    // 1 request was already sent to /api/faculty/results in the previous test
    let got429 = false;
    for (let i = 0; i < 25; i += 1) {
      const res = await request(app)
        .post('/api/faculty/verify')
        .set('x-faculty-pin', 'wrong-pin');
      if (res.status === 429) {
        got429 = true;
        assert.equal(res.body.success, false);
        assert.match(res.body.message, /Too many faculty/);
        break;
      }
      assert.equal(res.status, 401);
    }
    assert.equal(got429, true);
  });
});
