const express = require('express');
const router = express.Router();
const codingResultsController = require('../controllers/codingResultsController');

// Get coding results for a specific student and test
router.get('/results/:testId/:studentId', codingResultsController.getCodingResults);

// Get detailed submission result
router.get('/submission/:submissionId', codingResultsController.getSubmissionDetail);

// Get coding test summary for admin (all students)
router.get('/summary/:testId', codingResultsController.getCodingTestSummary);

// Fix missing results data
router.post('/fix-missing-results', codingResultsController.fixMissingResults);

module.exports = router;