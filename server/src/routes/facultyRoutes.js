const express = require('express');
const {
  verifyPin,
  getResults,
  exportResults,
} = require('../controllers/facultyController');
const { verifyFacultyPin } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorHandler');
const { facultyLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

router.use(facultyLimiter, verifyFacultyPin);

router.post('/verify', asyncHandler(verifyPin));
router.get('/results', asyncHandler(getResults));
router.get('/export', asyncHandler(exportResults));

module.exports = router;
