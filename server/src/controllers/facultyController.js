const { Result } = require('../models/Result');
const { buildResultsWorkbook } = require('../services/excelExportService');

/**
 * POST /api/faculty/verify
 * Confirms the faculty PIN passed via verifyFacultyPin middleware.
 */
async function verifyPin(req, res) {
  res.status(200).json({
    success: true,
    message: 'PIN verified',
  });
}

/**
 * GET /api/faculty/results
 * Returns all evaluated student results sorted by submission time descending, plus summary stats.
 */
async function getResults(req, res) {
  const records = await Result.find({})
    .select('submittedAt fullName registrationNumber email marks percentage attemptedCount')
    .sort({ submittedAt: -1 })
    .lean();

  const totalAttempts = records.length;
  let sumMarks = 0;
  let highestScore = 0;

  const results = records.map((record) => {
    sumMarks += record.marks;
    if (record.marks > highestScore) {
      highestScore = record.marks;
    }

    return {
      submittedAt: new Date(record.submittedAt).toISOString(),
      fullName: record.fullName,
      registrationNumber: record.registrationNumber,
      email: record.email,
      marks: record.marks,
      percentage: record.percentage,
      attemptedCount: record.attemptedCount,
    };
  });

  const averageScore =
    totalAttempts > 0 ? Number((sumMarks / totalAttempts).toFixed(2)) : 0;

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalAttempts,
        averageScore,
        highestScore,
      },
      results,
    },
  });
}

/**
 * GET /api/faculty/export
 * Streams an in-memory .xlsx workbook containing all student results.
 */
async function exportResults(req, res) {
  const records = await Result.find({})
    .select('submittedAt fullName registrationNumber email marks percentage attemptedCount')
    .sort({ submittedAt: -1 })
    .lean();

  const workbook = buildResultsWorkbook(records);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `CEC2001_MCQ_Results_${timestamp}.xlsx`;

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  await workbook.xlsx.write(res);
  if (!res.writableEnded) {
    res.end();
  }
}

module.exports = {
  verifyPin,
  getResults,
  exportResults,
};
