const express = require('express');
const router = express.Router();
const offlineAIController = require('../controllers/offlineAIController');

router.post('/generate', offlineAIController.generateOfflineQuestions);
router.post('/chat', offlineAIController.offlineChat);

module.exports = router;