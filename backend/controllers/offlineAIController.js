const ollamaService = require('./ollamaController');

// Offline AI question generation
exports.generateOfflineQuestions = async (req, res) => {
  try {
    const { prompt, questionType = 'mcq', questionCount = 5 } = req.body;
    
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const questions = await ollamaService.generateQuestions(prompt, questionType, questionCount);
    
    res.json({
      success: true,
      questions,
      source: 'offline-llm',
      model: 'llama3.2:3b'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Offline AI chat
exports.offlineChat = async (req, res) => {
  try {
    const { message, context } = req.body;
    
    const response = await ollamaService.chatWithStudent(message, context);
    
    res.json({
      success: true,
      response,
      source: 'offline-llm'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};