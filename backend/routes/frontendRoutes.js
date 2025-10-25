const express = require('express');
const router = express.Router();
const frontendController = require('../controllers/frontendController');
const { authenticateUser } = require('../middlewares/authMiddleware');

// Create frontend question (admin)
router.post('/create-question', 
  authenticateUser,
  frontendController.upload.single('referenceImage'),
  frontendController.createFrontendQuestion
);

// Get frontend questions by section
router.get('/questions/:sectionId', 
  frontendController.getFrontendQuestionsBySection
);

// Submit frontend code (student)
router.post('/submit-code', 
  authenticateUser,
  frontendController.submitFrontendCode
);

// Get submission by ID
router.get('/submission/:submissionId', 
  authenticateUser,
  frontendController.getSubmission
);

// Get submissions by student and test
router.get('/submissions/:studentId/:testId', 
  authenticateUser,
  frontendController.getSubmissionsByStudent
);

// Get submissions by student only
router.get('/submissions/:studentId', 
  authenticateUser,
  frontendController.getSubmissionsByStudent
);

// Score submission (admin)
router.put('/score/:submissionId', 
  authenticateUser,
  frontendController.scoreSubmission
);

// Generate preview
router.post('/preview', 
  frontendController.generatePreview
);

// Debug route
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Frontend routes are working!' });
});

module.exports = router;