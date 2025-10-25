const express = require('express');
const router = express.Router();
const testSessionController = require('../controllers/testSessionController');

// Test session routes
router.post('/start', testSessionController.startTestSession);
router.get('/:testId/:studentId/current', testSessionController.getCurrentSection);
router.post('/:testId/:studentId/submit', testSessionController.submitSection);
router.get('/:testId/:studentId/eligibility', testSessionController.checkTestEligibility);
router.get('/:testId/:studentId/results', testSessionController.getTestResults);

// Legacy route for backward compatibility
router.post('/create', async (req, res) => {
  try {
    const { testId, studentId } = req.body;
    return testSessionController.startTestSession(req, res);
  } catch (error) {
    console.error('Error in legacy create route:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create test session'
    });
  }
});

module.exports = router;