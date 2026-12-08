const rateLimit = require('express-rate-limit');

function resolveClientIp(req) {
  const nfIp = req.get('x-nf-client-connection-ip');
  if (nfIp) return nfIp.trim();

  const forwarded = req.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();

  return req.ip || 'unknown';
}

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: resolveClientIp,
    validate: { ip: false, xForwardedForHeader: false },
    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
      });
    },
  });
}

// Rate limit /api/exam/start to prevent session-creation abuse
const examStartLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: 'Too many exam start requests from this IP. Please try again later.',
});

// Strict rate limit on /api/faculty/* to mitigate PIN brute-force attacks
const facultyLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many faculty authentication attempts. Please try again later.',
});

module.exports = {
  examStartLimiter,
  facultyLimiter,
};
