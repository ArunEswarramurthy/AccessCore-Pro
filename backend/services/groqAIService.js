const axios = require('axios');

const GROQ_API_KEY = process.env.GROQ_API_KEY;

class GroqAIService {
  async generateResponse(message, context = 'learning') {
    try {
      console.log('🚀 Groq AI Service: Processing request...');
      
      const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: 'You are an expert AI tutor and learning assistant. Help students learn effectively with clear explanations, examples, and practical guidance. Provide comprehensive responses with step-by-step guidance, code snippets for programming topics, and an encouraging tone.'
          },
          {
            role: 'user',
            content: `Student Question: "${message}"\nContext: ${context}\n\nPlease provide a helpful educational response.`
          }
        ],
        temperature: 0.7,
        max_tokens: 1024,
        top_p: 1
      }, {
        headers: {
          'Authorization': `Bearer ${GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        },
        timeout: 15000
      });

      if (response.data?.choices?.[0]?.message?.content) {
        console.log('✅ Groq AI response received successfully');
        return response.data.choices[0].message.content;
      }
      
      throw new Error('Invalid response format from Groq AI');
      
    } catch (error) {
      console.error('🚨 Groq AI Service Error:', error.message);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }
      throw error;
    }
  }

  async isAvailable() {
    try {
      console.log('🔍 Testing Groq AI availability...');
      const testResponse = await this.generateResponse('Hello, test connection', 'test');
      const isAvailable = testResponse && testResponse.length > 0;
      console.log(`📊 Groq AI availability: ${isAvailable ? 'Available' : 'Unavailable'}`);
      return isAvailable;
    } catch (error) {
      console.log('❌ Groq AI availability check failed:', error.message);
      return false;
    }
  }
}

module.exports = new GroqAIService();