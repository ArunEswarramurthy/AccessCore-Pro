const express = require('express');
const router = express.Router();
const aiAssistantController = require('../controllers/aiAssistantController');

// AI Assistant Features
router.post('/explain', aiAssistantController.explainCode);
router.post('/debug', aiAssistantController.debugCode);
router.post('/optimize', aiAssistantController.optimizeCode);
router.post('/complete', aiAssistantController.completeCode);

module.exports = router;