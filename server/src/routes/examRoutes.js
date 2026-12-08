const express = require('express');
const { startExam, submitExam } = require('../controllers/examController');
const { asyncHandler } = require('../middleware/errorHandler');
const { examStartLimiter } = require('../middleware/rateLimiter');
const {
  startExamSchema,
  submitExamSchema,
  validateBody,
} = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/start',
  examStartLimiter,
  validateBody(startExamSchema),
  asyncHandler(startExam)
);

router.post(
  '/submit',
  validateBody(submitExamSchema),
  asyncHandler(submitExam)
);

module.exports = router;
