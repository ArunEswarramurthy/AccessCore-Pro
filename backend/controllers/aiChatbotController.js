const axios = require('axios');

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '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';

// AI Chatbot for student queries
exports.chatWithAI = async (req, res) => {
  try {
    const { message, context = 'general', studentId } = req.body;
    
    const systemPrompt = `You are an AI tutor for AccessCore Pro learning platform. 
    Context: ${context}
    
    Guidelines:
    - Be helpful, encouraging, and educational
    - Provide clear, concise explanations
    - Suggest practice resources when relevant
    - Keep responses under 150 words
    - If asked about platform features, guide them appropriately
    
    Student Question: ${message}`;
    
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: systemPrompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 300
      }
    }, {
      timeout: 15000
    });
    
    const aiResponse = response.data.response;
    
    res.json({ 
      success: true, 
      response: aiResponse,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Generate hints for coding problems
exports.generateHint = async (req, res) => {
  try {
    const { problemStatement, studentCode, difficulty } = req.body;
    
    const prompt = `Provide a helpful hint for this coding problem:
    
    Problem: ${problemStatement}
    Student's Current Code: ${studentCode || 'No code written yet'}
    Difficulty: ${difficulty}
    
    Give a subtle hint that guides without giving away the solution.
    Focus on approach or algorithm, not specific code.`;
    
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        num_predict: 200
      }
    }, {
      timeout: 15000
    });
    
    const hint = response.data.response;
    
    res.json({ success: true, hint });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};