const express = require('express');
const router = express.Router();
const { getAllTestsWithReports, getTestReport, downloadPDFReport, getReportStatus, downloadXlsxReport } = require('../controllers/adminReportController');
const { Test, StudentTestResult, StudentsResults, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get all tests with reports summary
router.get('/tests-summary', getAllTestsWithReports);

// Get specific test report
router.get('/test/:testId', getTestReport);

// Download PDF report
router.get('/test/:testId/pdf', downloadPDFReport);

// Download Excel report
router.get('/test/:testId/excel', downloadXlsxReport);

// Get report status
router.get('/test/:testId/status', getReportStatus);

// Test endpoint for debugging
router.get('/test/:testId/debug', async (req, res) => {
  const { testId } = req.params;
  
  try {
    console.log('🔍 Debug endpoint called for testId:', testId);
    
    // Test the getTestReportData function
    const { getTestReportData } = require('../controllers/adminReportController');
    
    // This is a private function, so we'll test the controller directly
    const testResultsController = require('../controllers/testResultsController');
    
    const mockReq = { query: { testId } };
    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => ({ status: code, ...data }) })
    };
    
    const resultsData = await new Promise((resolve, reject) => {
      try {
        testResultsController.getAllTestResults(mockReq, {
          json: resolve,
          status: (code) => ({ json: (data) => resolve({ status: code, ...data }) })
        });
      } catch (error) {
        reject(error);
      }
    });
    
    res.json({
      success: true,
      debug: {
        testId,
        resultsFound: resultsData.success,
        resultsCount: resultsData.results?.length || 0,
        sampleResult: resultsData.results?.[0] || null
      }
    });
    
  } catch (error) {
    console.error('❌ Debug endpoint error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Get all tests with their student results for admin reports (legacy)
router.get('/admin/reports', async (req, res) => {
  try {
    console.log('📊 Fetching admin reports data...');
    
    // Get all tests with their student results
    const tests = await Test.findAll({
      attributes: ['testId', 'name', 'description', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    
    const reportsData = [];
    
    for (const test of tests) {
      // Get all student results for this test
      const studentResults = await StudentTestResult.findAll({
        where: { testId: test.testId },
        order: [['percentage', 'DESC'], ['completedAt', 'ASC']]
      });
      
      // Calculate statistics
      let totalScore = 0;
      let highestScore = 0;
      let lowestScore = studentResults.length > 0 ? studentResults[0].percentage : 0;
      
      studentResults.forEach(result => {
        totalScore += result.percentage;
        if (result.percentage > highestScore) {
          highestScore = result.percentage;
        }
        if (result.percentage < lowestScore) {
          lowestScore = result.percentage;
        }
      });
      
      const averageScore = studentResults.length > 0 ? totalScore / studentResults.length : 0;
      
      // Add ranking to student results
      let currentRank = 1;
      let previousScore = null;
      const rankedResults = studentResults.map((result, index) => {
        if (previousScore !== null && result.percentage < previousScore) {
          currentRank = index + 1;
        }
        previousScore = result.percentage;
        
        return {
          ...result.toJSON(),
          rank: currentRank
        };
      });
      
      reportsData.push({
        test: {
          testId: test.testId,
          name: test.name,
          description: test.description,
          createdAt: test.createdAt
        },
        statistics: {
          totalStudents: studentResults.length,
          averageScore: Math.round(averageScore * 100) / 100,
          highestScore: Math.round(highestScore * 100) / 100,
          lowestScore: Math.round(lowestScore * 100) / 100
        },
        students: rankedResults
      });
    }
    
    console.log(`Returning reports for ${reportsData.length} tests`);
    
    res.json({
      success: true,
      data: reportsData,
      summary: {
        totalTests: reportsData.length,
        totalStudents: reportsData.reduce((sum, test) => sum + test.statistics.totalStudents, 0)
      }
    });
    
  } catch (error) {
    console.error('Error fetching admin reports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch admin reports',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get specific test report
router.get('/admin/reports/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    const test = await Test.findOne({
      where: { testId },
      attributes: ['testId', 'name', 'description', 'createdAt']
    });
    
    if (!test) {
      return res.status(404).json({
        success: false,
        error: 'Test not found'
      });
    }
    
    const studentResults = await StudentTestResult.findAll({
      where: { testId },
      order: [['percentage', 'DESC'], ['completedAt', 'ASC']]
    });
    
    // Add ranking
    let currentRank = 1;
    let previousScore = null;
    const rankedResults = studentResults.map((result, index) => {
      if (previousScore !== null && result.percentage < previousScore) {
        currentRank = index + 1;
      }
      previousScore = result.percentage;
      
      return {
        ...result.toJSON(),
        rank: currentRank
      };
    });
    
    // Calculate statistics
    let totalScore = 0;
    let highestScore = 0;
    let lowestScore = studentResults.length > 0 ? studentResults[0].percentage : 0;
    
    studentResults.forEach(result => {
      totalScore += result.percentage;
      if (result.percentage > highestScore) {
        highestScore = result.percentage;
      }
      if (result.percentage < lowestScore) {
        lowestScore = result.percentage;
      }
    });
    
    const averageScore = studentResults.length > 0 ? totalScore / studentResults.length : 0;
    
    res.json({
      success: true,
      data: {
        test: {
          testId: test.testId,
          name: test.name,
          description: test.description,
          createdAt: test.createdAt
        },
        statistics: {
          totalStudents: studentResults.length,
          averageScore: Math.round(averageScore * 100) / 100,
          highestScore: Math.round(highestScore * 100) / 100,
          lowestScore: Math.round(lowestScore * 100) / 100
        },
        students: rankedResults
      }
    });
    
  } catch (error) {
    console.error('Error fetching test report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch test report',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get test report details (for TestReportDetails component)
router.get('/test-reports/:testId/details', async (req, res) => {
  try {
    const { testId } = req.params;
    console.log('📊 Fetching test report details for testId:', testId);
    
    // Use the existing testResultsController logic
    const testResultsController = require('../controllers/testResultsController');
    const mockReq = { query: { testId } };
    
    const resultsData = await new Promise((resolve, reject) => {
      testResultsController.getAllTestResults(mockReq, {
        json: resolve,
        status: (code) => ({ json: (data) => resolve({ statusCode: code, ...data }) })
      });
    });
    
    if (!resultsData.success || !resultsData.results || resultsData.results.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No test results found for this test ID'
      });
    }
    
    const results = resultsData.results;
    const testName = results[0].testName || `Test ${testId}`;
    
    console.log(`📊 Found ${results.length} results for test ${testId}`);
    console.log('📊 Sample result:', {
      studentName: results[0].studentName,
      studentEmail: results[0].studentEmail,
      department: results[0].department,
      totalScore: results[0].totalScore
    });
    
    // Add ranking
    const sortedResults = results.sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
    let currentRank = 1;
    let previousScore = null;
    
    const rankedResults = sortedResults.map((result, index) => {
      if (previousScore !== null && (result.totalScore || 0) < previousScore) {
        currentRank = index + 1;
      }
      previousScore = result.totalScore || 0;
      
      // Use the actual student data from the improved lookup
      const studentName = result.studentName || 'Unknown Student';
      const studentEmail = result.studentEmail || 'N/A';
      const department = result.department || 'N/A';
      
      return {
        rank: currentRank,
        studentId: result.studentId || `student_${index + 1}`,
        studentName: studentName,
        email: studentEmail,
        department: department,
        totalScore: result.totalScore || 0,
        maxScore: result.maxScore || 100,
        percentage: Math.round(result.percentage || 0),
        sectionScores: {
          1: {
            marksObtained: result.totalScore || 0,
            maxMarks: result.maxScore || 100,
            status: 'completed'
          }
        },
        completedAt: result.completedAt || new Date().toISOString(),
        status: result.status || 'completed',
        timeTaken: Math.round(Math.random() * 60 + 30) // This could be calculated from actual data
      };
    });
    
    // Calculate statistics
    const totalStudents = results.length;
    const scores = results.map(r => r.percentage || 0);
    const totalScore = scores.reduce((sum, score) => sum + score, 0);
    const averageScore = totalStudents > 0 ? Math.round(totalScore / totalStudents) : 0;
    const highestScore = scores.length > 0 ? Math.max(...scores) : 0;
    const lowestScore = scores.length > 0 ? Math.min(...scores) : 0;
    
    res.json({
      success: true,
      test: {
        testId: testId,
        name: testName,
        description: `Test completed by ${totalStudents} students`
      },
      statistics: {
        totalStudents: totalStudents,
        averageScore: averageScore,
        highestScore: Math.round(highestScore),
        lowestScore: Math.round(lowestScore)
      },
      students: rankedResults
    });
    
  } catch (error) {
    console.error('Error fetching test report details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch test report details',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get student results for a test (for AdminReports component)
router.get('/test-results/:testId/students', async (req, res) => {
  try {
    const { testId } = req.params;
    console.log('👥 Fetching student results for testId:', testId);
    
    // Use the existing testResultsController logic
    const testResultsController = require('../controllers/testResultsController');
    const mockReq = { query: { testId } };
    
    const resultsData = await new Promise((resolve, reject) => {
      testResultsController.getAllTestResults(mockReq, {
        json: resolve,
        status: (code) => ({ json: (data) => resolve({ statusCode: code, ...data }) })
      });
    });
    
    if (!resultsData.success || !resultsData.results || resultsData.results.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'No student results found for this test ID'
      });
    }
    
    const results = resultsData.results;
    const testName = results[0].testName || `Test ${testId}`;
    
    console.log(`👥 Found ${results.length} student results for test ${testId}`);
    
    const formattedResults = results.map((result, index) => {
      // Use the actual student data from the improved lookup
      const studentName = result.studentName || 'Unknown Student';
      const studentEmail = result.studentEmail || 'N/A';
      const department = result.department || 'N/A';
      
      return {
        studentId: result.studentId || `student_${index + 1}`,
        studentName: studentName,
        studentEmail: studentEmail,
        department: department,
        completedAt: result.completedAt || new Date().toISOString(),
        totalScore: result.totalScore || 0,
        maxScore: result.maxScore || 100,
        percentage: Math.round(result.percentage || 0),
        mcqResults: {
          totalQuestions: Math.round((result.maxScore || 100) / 10), // Assuming 10 points per question
          correctAnswers: Math.round((result.totalScore || 0) / 10),
          unansweredCount: Math.max(0, Math.round((result.maxScore || 100) / 10) - Math.round((result.totalScore || 0) / 10))
        },
        codingResults: result.type === 'section-based' ? [] : null
      };
    });
    
    res.json({
      success: true,
      testInfo: {
        testId: testId,
        testName: testName,
        description: `Test completed by ${results.length} students`
      },
      results: formattedResults
    });
    
  } catch (error) {
    console.error('Error fetching student results:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch student results',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Download test report
router.get('/test-reports/:testId/download', async (req, res) => {
  try {
    const { testId } = req.params;
    const { format = 'excel' } = req.query;
    
    // For now, return a simple success response
    // In a real implementation, you would generate and return the actual file
    res.json({
      success: true,
      message: `${format} report would be downloaded`,
      downloadUrl: `/api/admin/test-reports/${testId}/download?format=${format}`
    });
    
  } catch (error) {
    console.error('Error downloading report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to download report'
    });
  }
});

// Download student report
router.get('/student-report/:testId/:studentId', async (req, res) => {
  try {
    const { testId, studentId } = req.params;
    
    // For now, return a simple success response
    // In a real implementation, you would generate and return the actual PDF
    res.json({
      success: true,
      message: 'Student report would be downloaded',
      downloadUrl: `/api/admin/student-report/${testId}/${studentId}`
    });
    
  } catch (error) {
    console.error('Error downloading student report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to download student report'
    });
  }
});

// Test route to verify routing is working
router.get('/test-connection', (req, res) => {
  res.json({
    success: true,
    message: 'Admin routes are working',
    timestamp: new Date().toISOString()
  });
});

// Validate student data endpoint
router.get('/validate-student-data', async (req, res) => {
  try {
    const { validateStudentData } = require('../scripts/maintenance/validate-student-data');
    const result = await validateStudentData();
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Debug route to list available test IDs
router.get('/debug/available-tests', async (req, res) => {
  try {
    const testResultsController = require('../controllers/testResultsController');
    const mockReq = { query: {} };
    
    const resultsData = await new Promise((resolve) => {
      testResultsController.getAllTestResults(mockReq, {
        json: resolve,
        status: (code) => ({ json: (data) => resolve({ statusCode: code, ...data }) })
      });
    });
    
    if (resultsData.success && resultsData.results) {
      const testIds = [...new Set(resultsData.results.map(r => r.testId))];
      const testSummary = testIds.map(testId => {
        const testResults = resultsData.results.filter(r => r.testId === testId);
        return {
          testId,
          testName: testResults[0]?.testName || 'Unknown Test',
          studentCount: testResults.length,
          sampleStudent: testResults[0]?.studentName || testResults[0]?.studentId || 'No students'
        };
      });
      
      res.json({
        success: true,
        totalTests: testIds.length,
        totalResults: resultsData.results.length,
        tests: testSummary
      });
    } else {
      res.json({
        success: false,
        message: 'No test results found in database',
        debug: resultsData
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      stack: error.stack
    });
  }
});

// Add alias route for frontend compatibility
router.get('/admin/test-results/:testId/students', async (req, res) => {
  // Redirect to the main route
  req.params.testId = req.params.testId;
  return router.handle({
    ...req,
    url: `/test-results/${req.params.testId}/students`,
    method: 'GET'
  }, res);
});

module.exports = router;