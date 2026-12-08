const { z } = require('zod');
const { QUESTION_MAP } = require('../constants/questionBank');

const ALLOWED_OPTIONS = ['A', 'B', 'C', 'D'];

const startExamSchema = z.object({
  fullName: z
    .string({ required_error: 'fullName is required' })
    .trim()
    .min(1, 'fullName cannot be empty')
    .max(120, 'fullName must be at most 120 characters'),
  registrationNumber: z
    .string({ required_error: 'registrationNumber is required' })
    .trim()
    .min(1, 'registrationNumber cannot be empty')
    .max(60, 'registrationNumber must be at most 60 characters'),
  email: z
    .string({ required_error: 'email is required' })
    .trim()
    .toLowerCase()
    .email('email must be a valid email address')
    .max(160, 'email must be at most 160 characters'),
});

const submitExamSchema = z.object({
  attemptToken: z
    .string({ required_error: 'attemptToken is required' })
    .trim()
    .uuid('attemptToken must be a valid UUID v4'),
  answers: z
    .record(
      z.string(),
      z.enum(ALLOWED_OPTIONS, {
        errorMap: () => ({ message: 'Answer option must be one of A, B, C, or D' }),
      }),
      { required_error: 'answers object is required' }
    )
    .superRefine((answersObj, ctx) => {
      for (const key of Object.keys(answersObj)) {
        const numericId = Number(key);
        if (!Number.isInteger(numericId) || String(numericId) !== key || !QUESTION_MAP.has(numericId)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: [key],
            message: `Invalid questionId "${key}". Valid IDs are 1 to ${QUESTION_MAP.size}`,
          });
        }
      }
    }),
});

/**
 * Express middleware that validates req.body with the provided Zod schema.
 * @param {z.ZodTypeAny} schema
 */
function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.body = parsed.data;
    return next();
  };
}

module.exports = {
  startExamSchema,
  submitExamSchema,
  validateBody,
};
