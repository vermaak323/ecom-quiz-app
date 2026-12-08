const path = require('path');
const dotenv = require('dotenv');
const { z } = require('zod');

// Load .env from server/ and repo root without overriding existing environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required'),
  FACULTY_PIN: z.string().min(4, 'FACULTY_PIN must be at least 4 characters long'),
  CORS_ORIGIN: z.string().trim().default('*'),
  EXAM_DURATION_MINUTES: z.coerce.number().int().positive().default(20),
  SUBMISSION_GRACE_MINUTES: z.coerce.number().int().nonnegative().default(2),
});

/**
 * Validates process.env against the expected schema and returns typed config.
 * @param {NodeJS.ProcessEnv} [rawEnv=process.env]
 */
function validateEnv(rawEnv = process.env) {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'ENV'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Environment configuration error: ${formatted}`);
  }

  return Object.freeze(parsed.data);
}

const env = validateEnv(process.env);

module.exports = {
  env,
  validateEnv,
};
