const crypto = require('crypto');
const { env } = require('../config/env');
const { AppError } = require('./errorHandler');

/**
 * Hashes a string to a fixed 32-byte SHA-256 digest so timingSafeEqual
 * compares equal-length buffers without leaking the secret PIN's length.
 *
 * @param {string} value
 * @returns {Buffer}
 */
function sha256Digest(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

/**
 * Protects faculty routes using constant-time comparison against FACULTY_PIN
 * provided via the `x-faculty-pin` request header.
 */
function verifyFacultyPin(req, res, next) {
  const providedPin = req.get('x-faculty-pin');

  if (typeof providedPin !== 'string' || providedPin.length === 0) {
    return next(new AppError(401, 'Unauthorized: Invalid or missing faculty PIN'));
  }

  const expectedDigest = sha256Digest(env.FACULTY_PIN);
  const providedDigest = sha256Digest(providedPin);

  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return next(new AppError(401, 'Unauthorized: Invalid or missing faculty PIN'));
  }

  return next();
}

module.exports = {
  verifyFacultyPin,
};
