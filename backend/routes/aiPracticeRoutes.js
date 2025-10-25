const express = require('express');
const router = express.Router();
const aiPracticeController = require('../controllers/aiPracticeController');

router.post('/generate', aiPracticeController.generateQuestions);
router.post('/save-result', aiPracticeController.saveResult);
router.get('/history/:studentId', aiPracticeController.getHistory);

module.exports = router;