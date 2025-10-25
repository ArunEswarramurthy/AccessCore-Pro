const axios = require('axios');

class BestLLMService {
  constructor() {
    this.groqApiKey = process.env.GROQ_API_KEY;
  }

  async generateQuestions(topic, count = 5, type = 'mcq') {
    const prompt = type === 'mcq' 
      ? `Generate ${count} multiple choice questions about "${topic}". Return JSON: [{"question":"...", "options":["A)...", "B)...", "C)...", "D)..."], "correct":"A", "explanation":"..."}]`
      : `Generate ${count} coding problems about "${topic}". Return JSON: [{"title":"...", "problem":"...", "input":"...", "output":"...", "testCases":[{"input":"...", "output":"..."}]}]`;

    try {
      if (!this.groqApiKey) {
        throw new Error('Groq API key not configured');
      }

      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        messages: [
          {
            role: "system",
            content: "Generate educational content as requested. Return only valid JSON format."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        model: "llama-3.1-8b-instant",
        stream: false,
        temperature: 0.7,
        max_tokens: 2000
      }, {
        headers: {
          'Authorization': `Bearer ${this.groqApiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 30000
      });

      return this.parseJSON(response.data.choices[0].message.content);
    } catch (error) {
      console.log('Groq AI unavailable, using fallback');
      return this.getFallback(type, count);
    }
  }

  async chatSupport(message) {
    try {
      if (!this.groqApiKey) {
        throw new Error('Groq API key not configured');
      }

      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        messages: [
          {
            role: "system",
            content: "You are a helpful tutor. Give brief, encouraging responses."
          },
          {
            role: "user",
            content: `Student asks: "${message}". Give a brief, encouraging response:`
          }
        ],
        model: "llama-3.1-8b-instant",
        stream: false,
        temperature: 0.6,
        max_tokens: 150
      }, {
        headers: {
          'Authorization': `Bearer ${this.groqApiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });

      return response.data.choices[0].message.content;
    } catch (error) {
      return "I'm here to help! Please try again.";
    }
  }

  parseJSON(text) {
    try {
      const match = text.match(/\[[\s\S]*\]/);
      return match ? JSON.parse(match[0]) : this.getFallback('mcq', 1);
    } catch {
      return this.getFallback('mcq', 1);
    }
  }

  getFallback(type, count) {
    const mcq = [{
      question: "What is the time complexity of binary search?",
      options: ["A) O(n)", "B) O(log n)", "C) O(n²)", "D) O(1)"],
      correct: "B",
      explanation: "Binary search divides the search space in half each time"
    }];

    const coding = [{
      title: "Array Sum",
      problem: "Calculate sum of array elements",
      input: "Array of integers",
      output: "Sum as integer",
      testCases: [{ input: "[1,2,3,4,5]", output: "15" }]
    }];

    return type === 'mcq' ? mcq : coding;
  }
}

module.exports = new BestLLMService();