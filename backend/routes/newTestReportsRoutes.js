const express = require('express');
const router = express.Router();
const { getTestReports, getTestDetails } = require('../controllers/newTestReportsController');

/**
 * NEW Test Reports Routes
 * Clean implementation with proper student data display
 */

// Get all test reports with real student data
router.get('/test-reports', getTestReports);

// Get detailed results for a specific test
router.get('/test-reports/:testId', getTestDetails);

module.exports = router;