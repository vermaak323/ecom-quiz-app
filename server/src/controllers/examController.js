const crypto = require('crypto');
const { env } = require('../config/env');
const { Attempt, ATTEMPT_STATUS } = require('../models/Attempt');
const { Result } = require('../models/Result');
const { getPublicQuestions } = require('../constants/questionBank');
const { evaluateSubmission } = require('../services/gradingService');
const { AppError } = require('../middleware/errorHandler');

/**
 * POST /api/exam/start
 * Initializes a timed exam attempt and returns sanitized questions.
 */
async function startExam(req, res) {
  const { fullName, registrationNumber, email } = req.body;

  const attemptToken = crypto.randomUUID();
  const startedAt = new Date();

  await Attempt.create({
    attemptToken,
    fullName,
    registrationNumber,
    email,
    startedAt,
    status: ATTEMPT_STATUS.IN_PROGRESS,
  });

  res.status(201).json({
    success: true,
    data: {
      attemptToken,
      durationMinutes: env.EXAM_DURATION_MINUTES,
      startedAt,
      questions: getPublicQuestions(),
    },
  });
}

/**
 * POST /api/exam/submit
 * Validates timer, grades answers server-side, stores Result, and returns detailed review.
 */
async function submitExam(req, res) {
  const { attemptToken, answers } = req.body;

  const attempt = await Attempt.findOne({ attemptToken });
  if (!attempt) {
    throw new AppError(404, 'Exam attempt not found');
  }

  if (attempt.status !== ATTEMPT_STATUS.IN_PROGRESS) {
    throw new AppError(409, 'Exam attempt has already been submitted or expired');
  }

  const submittedAt = new Date();
  const maxAllowedMs =
    (env.EXAM_DURATION_MINUTES + env.SUBMISSION_GRACE_MINUTES) * 60 * 1000;
  const elapsedMs = submittedAt.getTime() - new Date(attempt.startedAt).getTime();

  if (elapsedMs > maxAllowedMs) {
    await Attempt.updateOne(
      { _id: attempt._id, status: ATTEMPT_STATUS.IN_PROGRESS },
      { $set: { status: ATTEMPT_STATUS.EXPIRED } }
    );
    throw new AppError(400, 'Exam submission time limit exceeded; attempt marked as EXPIRED');
  }

  // Atomically claim the IN_PROGRESS attempt to prevent race-condition double submissions
  const claimedAttempt = await Attempt.findOneAndUpdate(
    { _id: attempt._id, status: ATTEMPT_STATUS.IN_PROGRESS },
    {
      $set: {
        status: ATTEMPT_STATUS.SUBMITTED,
        submittedAt,
      },
    },
    { new: true }
  );

  if (!claimedAttempt) {
    throw new AppError(409, 'Exam attempt has already been submitted or expired');
  }

  const {
    marks,
    totalMarks,
    percentage,
    attemptedCount,
    storedAnswers,
    review,
  } = evaluateSubmission(answers);

  await Result.create({
    attemptId: claimedAttempt._id,
    fullName: claimedAttempt.fullName,
    registrationNumber: claimedAttempt.registrationNumber,
    email: claimedAttempt.email,
    marks,
    totalMarks,
    percentage,
    attemptedCount,
    submittedAt,
    answers: storedAnswers,
  });

  res.status(200).json({
    success: true,
    data: {
      marks,
      totalMarks,
      percentage,
      attemptedCount,
      submittedAt,
      review,
    },
  });
}

module.exports = {
  startExam,
  submitExam,
};
