const express = require('express');
const router = express.Router();
const aiAnalysisController = require('../controllers/aiAnalysisController');
const aiChatbotController = require('../controllers/aiChatbotController');

// AI Analysis Routes
router.post('/analyze-response', aiAnalysisController.analyzeStudentResponse);
router.post('/study-plan', aiAnalysisController.generateStudyPlan);

// AI Chatbot Routes
router.post('/chat', aiChatbotController.chatWithAI);
router.post('/hint', aiChatbotController.generateHint);

module.exports = router;