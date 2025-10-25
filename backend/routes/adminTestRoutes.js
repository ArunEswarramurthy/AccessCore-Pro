const express = require('express');
const router = express.Router();
const adminTestController = require('../controllers/adminTestController');

// Create and assign test
router.post('/create-and-assign', adminTestController.createAndAssignTest);

// Get test overview
router.get('/overview/:testId', adminTestController.getTestOverview);

// Auto-generate reports
router.post('/auto-generate-reports', adminTestController.autoGenerateReports);

// Live test monitoring
router.get('/live-monitoring', adminTestController.getLiveTestMonitoring);

// Get test results for specific test
router.get('/test-results/:testId/students', async (req, res) => {
  try {
    const { testId } = req.params;
    const testResultsController = require('../controllers/testResultsController');
    
    // Use existing getAllTestResults with testId filter
    const mockReq = { query: { testId } };
    const mockRes = {
      json: (data) => {
        if (data.success && data.results) {
          res.json({
            success: true,
            results: data.results,
            testInfo: {
              testName: data.results[0]?.testName || `Test ${testId}`
            }
          });
        } else {
          res.json({ success: false, results: [], error: 'No results found' });
        }
      },
      status: (code) => ({ json: (data) => res.status(code).json(data) })
    };
    
    await testResultsController.getAllTestResults(mockReq, mockRes);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Download student report
router.get('/student-report/:testId/:studentId', async (req, res) => {
  try {
    const { testId, studentId } = req.params;
    
    // Generate a simple PDF response for now
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="student_${studentId}_report.pdf"`);
    
    // Send a placeholder response
    res.status(200).send('PDF report generation in progress');
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Download test PDF report
router.get('/test/:testId/pdf', async (req, res) => {
  try {
    const { testId } = req.params;
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="test_${testId}_report.pdf"`);
    
    res.status(200).send('PDF report generation in progress');
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Download all test reports
router.get('/test-reports/download-all', async (req, res) => {
  try {
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="all_reports.zip"');
    
    res.status(200).send('Bulk report generation in progress');
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;