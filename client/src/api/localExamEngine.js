import { LOCAL_QUESTION_BANK } from '../data/localQuestionBank';
import { buildLocalResultsXlsx } from '../utils/xlsxBuilder';

const ATTEMPTS_KEY = 'cec2001_local_attempts_v1';
const RESULTS_KEY = 'cec2001_local_results_v1';

const EXAM_DURATION_MINUTES = 20;
const SUBMISSION_GRACE_MINUTES = 2;
export const LOCAL_DEFAULT_FACULTY_PIN =
  import.meta.env.VITE_LOCAL_FACULTY_PIN || '123456';

function readJsonArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function makeError(status, message, errors = []) {
  const err = new Error(message);
  err.name = 'ApiError';
  err.status = status;
  err.errors = errors;
  return err;
}

export function localStartExam({ fullName, registrationNumber, email }) {
  const cleanName = String(fullName || '').trim();
  const cleanReg = String(registrationNumber || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();

  const errors = [];
  if (!cleanName) errors.push({ field: 'fullName', message: 'fullName cannot be empty' });
  if (!cleanReg) {
    errors.push({
      field: 'registrationNumber',
      message: 'registrationNumber cannot be empty',
    });
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.push({ field: 'email', message: 'email must be a valid email address' });
  }
  if (errors.length > 0) {
    throw makeError(400, 'Validation failed', errors);
  }

  const attemptToken = generateUuid();
  const startedAt = new Date().toISOString();

  const attempts = readJsonArray(ATTEMPTS_KEY);
  attempts.push({
    attemptToken,
    fullName: cleanName,
    registrationNumber: cleanReg,
    email: cleanEmail,
    startedAt,
    submittedAt: null,
    status: 'IN_PROGRESS',
  });
  writeJsonArray(ATTEMPTS_KEY, attempts);

  const questions = LOCAL_QUESTION_BANK.map(({ id, module, question, options }) => ({
    id,
    module,
    question,
    options,
  }));

  return {
    attemptToken,
    durationMinutes: EXAM_DURATION_MINUTES,
    startedAt,
    questions,
  };
}

export function localSubmitExam({ attemptToken, answers = {} }) {
  const attempts = readJsonArray(ATTEMPTS_KEY);
  const index = attempts.findIndex((a) => a.attemptToken === attemptToken);

  if (index === -1) {
    throw makeError(404, 'Exam attempt not found');
  }

  const attempt = attempts[index];
  if (attempt.status !== 'IN_PROGRESS') {
    throw makeError(409, 'Exam attempt has already been submitted or expired');
  }

  const submittedAt = new Date();
  const maxAllowedMs =
    (EXAM_DURATION_MINUTES + SUBMISSION_GRACE_MINUTES) * 60 * 1000;
  const elapsedMs = submittedAt.getTime() - new Date(attempt.startedAt).getTime();

  if (elapsedMs > maxAllowedMs) {
    attempt.status = 'EXPIRED';
    writeJsonArray(ATTEMPTS_KEY, attempts);
    throw makeError(400, 'Exam submission time limit exceeded; attempt marked as EXPIRED');
  }

  let marks = 0;
  let attemptedCount = 0;

  const review = LOCAL_QUESTION_BANK.map((question) => {
    const selectedOption = answers[String(question.id)] || null;
    if (selectedOption !== null) {
      attemptedCount += 1;
    }
    const isCorrect = selectedOption === question.correctOption;
    if (isCorrect) {
      marks += 1;
    }

    return {
      id: question.id,
      module: question.module,
      question: question.question,
      options: question.options,
      selectedOption,
      correctOption: question.correctOption,
      isCorrect,
      explanation: question.explanation,
    };
  });

  const totalMarks = LOCAL_QUESTION_BANK.length;
  const percentage = Number(((marks / totalMarks) * 100).toFixed(2));
  const submittedIso = submittedAt.toISOString();

  attempt.status = 'SUBMITTED';
  attempt.submittedAt = submittedIso;
  writeJsonArray(ATTEMPTS_KEY, attempts);

  const results = readJsonArray(RESULTS_KEY);
  results.push({
    attemptToken,
    submittedAt: submittedIso,
    fullName: attempt.fullName,
    registrationNumber: attempt.registrationNumber,
    email: attempt.email,
    marks,
    totalMarks,
    percentage,
    attemptedCount,
  });
  writeJsonArray(RESULTS_KEY, results);

  return {
    marks,
    totalMarks,
    percentage,
    attemptedCount,
    submittedAt: submittedIso,
    review,
  };
}

export function localVerifyFacultyPin(pin) {
  if (!pin || pin !== LOCAL_DEFAULT_FACULTY_PIN) {
    throw makeError(401, 'Unauthorized: Invalid or missing faculty PIN');
  }
  return { success: true, message: 'PIN verified' };
}

export function localGetFacultyResults(pin) {
  localVerifyFacultyPin(pin);

  const rawResults = readJsonArray(RESULTS_KEY);
  const sorted = [...rawResults].sort(
    (a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)
  );

  const totalAttempts = sorted.length;
  let sumMarks = 0;
  let highestScore = 0;

  const results = sorted.map((r) => {
    sumMarks += r.marks;
    if (r.marks > highestScore) {
      highestScore = r.marks;
    }
    return {
      submittedAt: r.submittedAt,
      fullName: r.fullName,
      registrationNumber: r.registrationNumber,
      email: r.email,
      marks: r.marks,
      percentage: r.percentage,
      attemptedCount: r.attemptedCount,
    };
  });

  const averageScore =
    totalAttempts > 0 ? Number((sumMarks / totalAttempts).toFixed(2)) : 0;

  return {
    stats: {
      totalAttempts,
      averageScore,
      highestScore,
    },
    results,
  };
}

export function localDownloadFacultyExport(pin) {
  const { results } = localGetFacultyResults(pin);
  const bytes = buildLocalResultsXlsx(results);
  const blob = new Blob([bytes], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  return {
    blob,
    filename: `CEC2001_MCQ_Results_${timestamp}.xlsx`,
  };
}
