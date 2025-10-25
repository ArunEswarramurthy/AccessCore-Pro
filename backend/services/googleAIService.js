const axios = require('axios');

const GOOGLE_AI_API_KEY = 'AIzaSyDjT9tqVN9lV3_lua8noKGU9DYiPtGn8fE';

class GoogleAIService {
  async generateResponse(message, context = 'learning') {
    try {
      console.log('🚀 Google AI Service: Processing request...');
      
      // Try available models
      const models = [
        'gemini-pro',
        'gemini-1.5-flash',
        'gemini-1.5-pro'
      ];
      
      for (const model of models) {
        try {
          console.log(`🔄 Trying model: ${model}`);
          const response = await this.tryModel(model, message, context);
          if (response && response.trim().length > 0) {
            console.log(`✅ Success with model: ${model}`);
            return response;
          }
        } catch (error) {
          console.log(`❌ Model ${model} failed:`, error.message);
          continue;
        }
      }
      
      throw new Error('All Google AI models failed to respond');
      
    } catch (error) {
      console.error('🚨 Google AI Service Error:', error.message);
      throw error;
    }
  }
  
  async tryModel(model, message, context) {
    const prompt = `You are an expert AI tutor and learning assistant. Help students learn effectively.

Student Question: "${message}"
Context: ${context}

Provide a clear, helpful educational response with examples and explanations.`;

    const requestBody = {
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 1024
      }
    };

    const url = `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${GOOGLE_AI_API_KEY}`;
    
    const response = await axios.post(url, requestBody, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000
    });

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return response.data.candidates[0].content.parts[0].text;
    }
    
    throw new Error('Invalid response format');
  }

  async isAvailable() {
    try {
      console.log('🔍 Testing Google AI availability...');
      const testResponse = await this.generateResponse('Hello, test connection', 'test');
      const isAvailable = testResponse && testResponse.length > 0;
      console.log(`📊 Google AI availability: ${isAvailable ? 'Available' : 'Unavailable'}`);
      return isAvailable;
    } catch (error) {
      console.log('❌ Google AI availability check failed:', error.message);
      return false;
    }
  }
}

module.exports = new GoogleAIService();