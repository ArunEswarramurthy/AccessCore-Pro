const axios = require('axios');

exports.generateQuestions = async (req, res) => {
  try {
    const { prompt, questionType = 'mcq', questionCount = 5 } = req.body;
    
    const systemPrompt = questionType === 'mcq' 
      ? `Generate ${questionCount} MCQ questions about "${prompt}". Format: [{"question":"...", "options":["A)...", "B)...", "C)...", "D)..."], "correct":"A", "explanation":"..."}]`
      : `Generate ${questionCount} coding problems about "${prompt}". Format: [{"title":"...", "problem":"...", "testCases":[{"input":"...", "output":"..."}]}]`;

    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: systemPrompt,
      stream: false
    });

    const questions = parseResponse(response.data.response);
    
    res.json({
      success: true,
      questions,
      source: 'local-llm'
    });
  } catch (error) {
    res.status(500).json({ error: 'Local AI unavailable' });
  }
};

function parseResponse(text) {
  try {
    const match = text.match(/\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : getFallback();
  } catch {
    return getFallback();
  }
}

function getFallback() {
  return [{
    question: "What is 2 + 2?",
    options: ["A) 3", "B) 4", "C) 5", "D) 6"],
    correct: "B",
    explanation: "Basic addition: 2 + 2 = 4"
  }];
}