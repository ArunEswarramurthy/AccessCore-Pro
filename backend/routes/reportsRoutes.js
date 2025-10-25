const express = require('express');
const router = express.Router();
const reportsController = require('../controllers/reportsController');
const downloadReportsController = require('../controllers/downloadReportsController');

// Get overview statistics
router.get('/overview', reportsController.getOverviewStats);

// Get student performance data
router.get('/student-performance', reportsController.getStudentPerformance);

// Get test analytics
router.get('/test-analytics', reportsController.getTestAnalytics);

// Simple test route
router.get('/test-simple', async (req, res) => {
  try {
    const { StudentsResults } = require('../models');
    const count = await StudentsResults.count();
    res.json({ success: true, count, message: 'Simple test working' });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

// Get test history for admin reports
router.get('/test-history', async (req, res) => {
  try {
    console.log('📊 Fetching test history for admin reports...');
    
    // Get data directly from StudentsResults table
    const { StudentsResults } = require('../models');
    
    console.log('📊 Querying StudentsResults table...');
    const results = await StudentsResults.findAll({
      order: [['completedAt', 'DESC']]
    });
    
    console.log(`📊 Query completed, found ${results ? results.length : 0} results`);
    
    if (!results || results.length === 0) {
      console.log('📊 No results found, returning empty data');
      return res.json({
        success: true,
        data: [],
        debug: 'No results from StudentsResults table'
      });
    }
    
    console.log(`📊 Found ${results.length} results`);
    console.log('📊 Sample result:', results[0] ? {
      testId: results[0].testId,
      testName: results[0].testName,
      studentName: results[0].studentName
    } : 'No sample available');
    
    // Group results by testId to create test history
    const testGroups = {};
    
    results.forEach(result => {
      const testId = result.testId;
      if (!testGroups[testId]) {
        testGroups[testId] = {
          testId: testId,
          testName: result.testName || `Test ${testId}`,
          description: `Test completed by students`,
          createdDate: result.completedAt,
          students: [],
          totalScore: 0,
          maxScore: result.maxScore || 100
        };
      }
      testGroups[testId].students.push({
        testId: result.testId,
        testName: result.testName,
        studentId: result.sinNumber || result.userEmail,
        studentName: result.studentName,
        studentEmail: result.userEmail,
        department: result.department,
        sinNumber: result.sinNumber,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        percentage: result.percentage,
        completedAt: result.completedAt,
        status: 'completed',
        type: 'simple'
      });
    });
    
    // Convert to test history format
    const testHistory = Object.values(testGroups).map(group => {
      const students = group.students;
      const totalAttempts = students.length;
      const completedAttempts = students.length; // All results are completed
      const totalScore = students.reduce((sum, s) => sum + (s.percentage || 0), 0);
      const averageScore = totalAttempts > 0 ? Math.round(totalScore / totalAttempts) : 0;
      const lastAttempt = students.length > 0 ? 
        Math.max(...students.map(s => new Date(s.completedAt).getTime())) : null;
      
      return {
        testId: group.testId,
        testName: group.testName,
        description: `${totalAttempts} student${totalAttempts !== 1 ? 's' : ''} completed`,
        createdDate: group.createdDate,
        totalAttempts: totalAttempts,
        completedAttempts: completedAttempts,
        averageScore: averageScore,
        status: 'active',
        lastAttempt: lastAttempt ? new Date(lastAttempt).toISOString() : null,
        hasResults: true,
        displayResult: true,
        resultsReleased: false
      };
    });
    
    // Sort by creation date (most recent first)
    testHistory.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
    
    console.log(`📊 Returning ${testHistory.length} tests in history`);
    
    res.json({
      success: true,
      data: testHistory
    });
    
  } catch (error) {
    console.error('❌ Error fetching test history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch test history',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Get recent reports
router.get('/recent', reportsController.getRecentReports);

// Generate new report
router.post('/generate', reportsController.generateReport);

// Generate test report
router.post('/generate-test-report/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    
    // Check if test results exist using the proper controller
    const testResultsController = require('../controllers/testResultsController');
    const mockReq = { query: { testId } };
    const mockRes = {
      json: (data) => data,
      status: (code) => ({ json: (data) => ({ ...data, statusCode: code }) })
    };
    
    const resultsData = await testResultsController.getAllTestResults(mockReq, mockRes);
    
    if (resultsData && resultsData.success && resultsData.results && resultsData.results.length > 0) {
      res.json({
        success: true,
        message: `Report for test ${testId} is ready`,
        data: {
          testId,
          testName: resultsData.results[0].testName,
          totalStudents: resultsData.results.length,
          averageScore: Math.round(resultsData.results.reduce((sum, r) => sum + r.percentage, 0) / resultsData.results.length),
          reportGenerated: true
        }
      });
    } else {
      res.status(404).json({
        success: false,
        error: 'No test results found for this test'
      });
    }
  } catch (error) {
    console.error('Error generating test report:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to generate test report'
    });
  }
});

// Get tests in date range
router.get('/tests-in-range', reportsController.getTestsInRange);

// Generate test report
router.get('/test-report/:testId', reportsController.generateTestReport);

// Get live test activity
router.get('/live-activity', reportsController.getLiveActivity);

// Get all test results for admin
router.get('/all-test-results', reportsController.getAllTestResults);

// Get test results for reports page
router.get('/test-results', reportsController.getTestResults);

// Get test results by specific test ID
router.get('/test-results/:testId', reportsController.getTestResultsByTestId);

// Download comprehensive test report
router.get('/download-test-report/:testId', reportsController.downloadTestReport);

// Download assessment report for a test (legacy format)
router.get('/download-assessment/:testId', reportsController.downloadAssessmentReport);

// Download bulk report
router.get('/download-bulk-report', reportsController.downloadBulkReport);

// Download report
router.get('/download/:reportId', reportsController.downloadReport);

// Simple test report endpoint (JSON format)
router.get('/simple-test-report/:testId', async (req, res) => {
  try {
    const { testId } = req.params;
    const SimpleReportGenerator = require('../utils/simpleReportGenerator');
    await SimpleReportGenerator.generateJSONReport(testId, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Download detailed report by session ID
router.get('/download/:sessionId/detailed', downloadReportsController.downloadDetailedReport);

// Download assessment report by session ID
router.get('/download/:sessionId/assessment', downloadReportsController.downloadAssessmentReportBySession);

module.exports = router;