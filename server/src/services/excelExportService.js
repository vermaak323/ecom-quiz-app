const ExcelJS = require('exceljs');

/**
 * Builds an in-memory Excel (.xlsx) workbook containing student-wise exam results.
 * Columns: Submission Time | Full Name | Registration Number | Email | Marks | Percentage | Attempted Count
 *
 * @param {Array<Object>} results
 * @returns {ExcelJS.Workbook}
 */
function buildResultsWorkbook(results = []) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'CEC2001 Online MCQ Examination Portal';
  workbook.created = new Date();

  const worksheet = workbook.addWorksheet('CEC2001 Results', {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  worksheet.columns = [
    { header: 'Submission Time', key: 'submittedAt', width: 24 },
    { header: 'Full Name', key: 'fullName', width: 26 },
    { header: 'Registration Number', key: 'registrationNumber', width: 22 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Marks', key: 'marks', width: 10 },
    { header: 'Percentage', key: 'percentage', width: 14 },
    { header: 'Attempted Count', key: 'attemptedCount', width: 18 },
  ];

  const headerRow = worksheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F4E78' },
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
  headerRow.height = 24;

  for (const record of results) {
    const row = worksheet.addRow({
      submittedAt: record.submittedAt ? new Date(record.submittedAt).toISOString() : '',
      fullName: record.fullName,
      registrationNumber: record.registrationNumber,
      email: record.email,
      marks: record.marks,
      percentage: record.percentage,
      attemptedCount: record.attemptedCount,
    });

    row.getCell('marks').alignment = { horizontal: 'center' };
    row.getCell('percentage').numFmt = '0.00';
    row.getCell('percentage').alignment = { horizontal: 'center' };
    row.getCell('attemptedCount').alignment = { horizontal: 'center' };
  }

  return workbook;
}

module.exports = {
  buildResultsWorkbook,
};
