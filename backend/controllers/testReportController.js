const { StudentsResults, sequelize } = require('../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Store student test result
exports.storeTestResult = async (req, res) => {
  try {
    const { studentName, email, rollNumber, subjects } = req.body;

    // Validate email
    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing Email ID. Please enter a correct email."
      });
    }

    // Validate required fields
    if (!studentName || !subjects || !Array.isArray(subjects)) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields: studentName, email, subjects"
      });
    }

    const transaction = await sequelize.transaction();

    try {
      // Delete existing records for this student+email combination
      await StudentsResults.destroy({
        where: {
          studentName,
          email
        },
        transaction
      });

      // Calculate totals
      let totalMarks = 0;
      let totalMaxMarks = 0;

      const results = [];

      // Store each subject result
      for (const subject of subjects) {
        const { name, marks, maxMarks = 100 } = subject;
        
        if (!name || marks === undefined) {
          throw new Error(`Invalid subject data: ${JSON.stringify(subject)}`);
        }

        totalMarks += parseInt(marks);
        totalMaxMarks += parseInt(maxMarks);

        const percentage = (marks / maxMarks) * 100;
        const status = percentage >= 60 ? 'PASS' : 'FAIL';

        const result = await StudentsResults.create({
          studentName,
          email,
          rollNumber: rollNumber || `ROLL${Date.now()}`,
          subject: name,
          marks: parseInt(marks),
          total: parseInt(maxMarks),
          percentage: parseFloat(percentage.toFixed(2)),
          status
        }, { transaction });

        results.push(result);
      }

      await transaction.commit();

      // Calculate overall result
      const overallPercentage = (totalMarks / totalMaxMarks) * 100;
      const overallStatus = overallPercentage >= 60 ? 'PASS' : 'FAIL';

      console.log(`✅ Stored results for ${studentName} (${email}): ${totalMarks}/${totalMaxMarks} (${overallPercentage.toFixed(2)}%)`);

      res.json({
        success: true,
        message: "Test results stored successfully",
        data: {
          studentName,
          email,
          rollNumber: rollNumber || `ROLL${Date.now()}`,
          totalMarks,
          totalMaxMarks,
          percentage: parseFloat(overallPercentage.toFixed(2)),
          status: overallStatus,
          subjects: results.length
        }
      });

    } catch (error) {
      await transaction.rollback();
      throw error;
    }

  } catch (error) {
    console.error('❌ Error storing test result:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to store test result'
    });
  }
};

// Get student test report
exports.getTestReport = async (req, res) => {
  try {
    const { studentName, email } = req.query;

    // Validate email
    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing Email ID. Please enter a correct email."
      });
    }

    if (!studentName) {
      return res.status(400).json({
        success: false,
        message: "Student name is required"
      });
    }

    // Fetch student results
    const results = await StudentsResults.findAll({
      where: {
        studentName,
        email
      },
      order: [['subject', 'ASC']]
    });

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No test results found for this student"
      });
    }

    // Calculate totals
    const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    const totalMaxMarks = results.reduce((sum, result) => sum + result.total, 0);
    const overallPercentage = (totalMarks / totalMaxMarks) * 100;
    const overallStatus = overallPercentage >= 60 ? 'PASS' : 'FAIL';

    const report = {
      studentName: results[0].studentName,
      email: results[0].email,
      rollNumber: results[0].rollNumber,
      subjects: results.map(result => ({
        name: result.subject,
        marks: result.marks,
        total: result.total,
        percentage: result.percentage
      })),
      totalMarks,
      totalMaxMarks,
      overallPercentage: parseFloat(overallPercentage.toFixed(2)),
      status: overallStatus,
      generatedAt: new Date()
    };

    console.log(`📊 Generated report for ${studentName} (${email})`);

    res.json({
      success: true,
      data: report
    });

  } catch (error) {
    console.error('❌ Error generating test report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate test report'
    });
  }
};

// Download test report as PDF
exports.downloadTestReport = async (req, res) => {
  try {
    const { studentName, email } = req.query;

    // Validate email
    if (!email || !validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing Email ID. Please enter a correct email."
      });
    }

    // Fetch student results
    const results = await StudentsResults.findAll({
      where: {
        studentName,
        email
      },
      order: [['subject', 'ASC']]
    });

    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No test results found for this student"
      });
    }

    // Calculate totals
    const totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    const totalMaxMarks = results.reduce((sum, result) => sum + result.total, 0);
    const overallPercentage = (totalMarks / totalMaxMarks) * 100;
    const overallStatus = overallPercentage >= 60 ? 'PASS' : 'FAIL';

    // Generate PDF
    const PDFDocument = require('pdfkit');
    const doc = new PDFDocument({ margin: 50 });

    const filename = `${studentName.replace(/[^a-zA-Z0-9]/g, '_')}_Test_Report.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Student Test Report', { align: 'center' });
    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // Student Details
    doc.fontSize(14)
       .text(`Name: ${results[0].studentName}`)
       .text(`Email: ${results[0].email}`)
       .text(`Roll No: ${results[0].rollNumber}`)
       .moveDown();

    // Subject-wise marks
    doc.fontSize(12).text('Subject-wise Marks:', { underline: true });
    doc.moveDown(0.5);

    results.forEach(result => {
      doc.text(`Subject: ${result.subject} – ${result.marks}/${result.total} (${result.percentage}%)`);
    });

    doc.moveDown();

    // Overall Result
    doc.fontSize(14)
       .text(`Total: ${totalMarks}/${totalMaxMarks}`)
       .text(`Percentage: ${overallPercentage.toFixed(2)}%`)
       .fillColor(overallStatus === 'PASS' ? 'green' : 'red')
       .text(`Result: ${overallStatus}`)
       .fillColor('black');

    doc.moveDown();
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown();

    // Footer
    doc.fontSize(10)
       .text(`Generated on: ${new Date().toLocaleString()}`, { align: 'center' });

    doc.end();

    console.log(`📄 PDF report generated for ${studentName} (${email})`);

  } catch (error) {
    console.error('❌ Error generating PDF report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate PDF report'
    });
  }
};

// Get all students list
exports.getAllStudents = async (req, res) => {
  try {
    const students = await StudentsResults.findAll({
      attributes: [
        'studentName',
        'email',
        'rollNumber',
        [sequelize.fn('COUNT', sequelize.col('subject')), 'subjectCount'],
        [sequelize.fn('SUM', sequelize.col('marks')), 'totalMarks'],
        [sequelize.fn('SUM', sequelize.col('total')), 'totalMaxMarks']
      ],
      group: ['studentName', 'email', 'rollNumber'],
      order: [['studentName', 'ASC']]
    });

    const studentList = students.map(student => {
      const percentage = (student.dataValues.totalMarks / student.dataValues.totalMaxMarks) * 100;
      return {
        studentName: student.studentName,
        email: student.email,
        rollNumber: student.rollNumber,
        subjectCount: student.dataValues.subjectCount,
        totalMarks: student.dataValues.totalMarks,
        totalMaxMarks: student.dataValues.totalMaxMarks,
        percentage: parseFloat(percentage.toFixed(2)),
        status: percentage >= 60 ? 'PASS' : 'FAIL'
      };
    });

    res.json({
      success: true,
      data: studentList
    });

  } catch (error) {
    console.error('❌ Error fetching students:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch students list'
    });
  }
};

// Download all test reports as Excel
exports.downloadAllTestReports = async (req, res) => {
  try {
    // Fetch all test results from database
    const allResults = await StudentsResults.findAll({
      order: [['studentName', 'ASC'], ['subject', 'ASC']]
    });

    if (allResults.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No test results found"
      });
    }

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('All Test Reports');

    // Define columns
    worksheet.columns = [
      { header: 'Student Name', key: 'studentName', width: 20 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Subject', key: 'subject', width: 20 },
      { header: 'Marks Obtained', key: 'marks', width: 15 },
      { header: 'Total Marks', key: 'total', width: 12 },
      { header: 'Percentage', key: 'percentage', width: 12 },
      { header: 'Status', key: 'status', width: 10 },
      { header: 'Test Date', key: 'createdAt', width: 15 }
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    };
    worksheet.getRow(1).font.color = { argb: 'FFFFFFFF' };

    // Add data rows
    allResults.forEach(result => {
      const row = worksheet.addRow({
        studentName: result.studentName,
        email: result.email,
        rollNumber: result.rollNumber,
        subject: result.subject,
        marks: result.marks,
        total: result.total,
        percentage: `${result.percentage}%`,
        status: result.status,
        createdAt: result.createdAt ? new Date(result.createdAt).toLocaleDateString() : 'N/A'
      });

      // Color code status
      if (result.status === 'PASS') {
        row.getCell('status').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF92D050' }
        };
      } else {
        row.getCell('status').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFF6B6B' }
        };
      }
    });

    // Add summary sheet
    const summarySheet = workbook.addWorksheet('Summary');
    
    // Group results by student
    const studentGroups = {};
    allResults.forEach(result => {
      const key = `${result.studentName}_${result.email}`;
      if (!studentGroups[key]) {
        studentGroups[key] = {
          studentName: result.studentName,
          email: result.email,
          rollNumber: result.rollNumber,
          subjects: [],
          totalMarks: 0,
          totalMaxMarks: 0
        };
      }
      studentGroups[key].subjects.push(result);
      studentGroups[key].totalMarks += result.marks;
      studentGroups[key].totalMaxMarks += result.total;
    });

    // Summary sheet columns
    summarySheet.columns = [
      { header: 'Student Name', key: 'studentName', width: 20 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Roll Number', key: 'rollNumber', width: 15 },
      { header: 'Total Subjects', key: 'subjectCount', width: 15 },
      { header: 'Total Marks', key: 'totalMarks', width: 12 },
      { header: 'Max Marks', key: 'maxMarks', width: 12 },
      { header: 'Overall %', key: 'overallPercentage', width: 12 },
      { header: 'Overall Status', key: 'overallStatus', width: 15 }
    ];

    // Style summary header
    summarySheet.getRow(1).font = { bold: true };
    summarySheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF70AD47' }
    };
    summarySheet.getRow(1).font.color = { argb: 'FFFFFFFF' };

    // Add summary data
    Object.values(studentGroups).forEach(student => {
      const overallPercentage = (student.totalMarks / student.totalMaxMarks) * 100;
      const overallStatus = overallPercentage >= 60 ? 'PASS' : 'FAIL';
      
      const row = summarySheet.addRow({
        studentName: student.studentName,
        email: student.email,
        rollNumber: student.rollNumber,
        subjectCount: student.subjects.length,
        totalMarks: student.totalMarks,
        maxMarks: student.totalMaxMarks,
        overallPercentage: `${overallPercentage.toFixed(2)}%`,
        overallStatus: overallStatus
      });

      // Color code overall status
      if (overallStatus === 'PASS') {
        row.getCell('overallStatus').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF92D050' }
        };
      } else {
        row.getCell('overallStatus').fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFFF6B6B' }
        };
      }
    });

    // Set response headers
    const filename = `All_Test_Reports_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();

    console.log(`📊 Excel report generated with ${allResults.length} records`);

  } catch (error) {
    console.error('❌ Error generating Excel report:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate Excel report'
    });
  }
};

module.exports = {
  storeTestResult: exports.storeTestResult,
  getTestReport: exports.getTestReport,
  downloadTestReport: exports.downloadTestReport,
  getAllStudents: exports.getAllStudents,
  downloadAllTestReports: exports.downloadAllTestReports
};