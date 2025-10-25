const express = require('express');
const router = express.Router();
const localAIController = require('../controllers/localAIController');

router.post('/generate', localAIController.generateQuestions);

module.exports = router;