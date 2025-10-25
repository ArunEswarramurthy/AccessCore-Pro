const express = require('express');
const router = express.Router();
const studentChatController = require('../controllers/studentChatController');

router.post('/chat', studentChatController.chatWithAI);

module.exports = router;