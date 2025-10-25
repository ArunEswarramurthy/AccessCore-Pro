const axios = require('axios');

// Test Grok AI integration for compiler
async function testGrokAI() {
  try {
    const GROQ_API_KEY = process.env.GROQ_API_KEY || 'your_groq_api_key_here';
    
    console.log('🧪 Testing Grok AI for Compiler Assistant...');
    
    const testPrompt = `Debug this Java code and explain the error:

Code:
public class Test {
    public static void main(String[] args) {
        int x = 5;
        System.out.println(x + y);
    }
}

Error:
cannot find symbol - variable y

Provide a clear explanation and solution.`;

    const response = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: testPrompt }],
      temperature: 0.7,
      max_tokens: 1500
    }, {
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json'
      },
      timeout: 15000
    });
    
    console.log('✅ Grok AI Response:');
    console.log('=' .repeat(50));
    console.log(response.data.choices[0].message.content);
    console.log('=' .repeat(50));
    console.log('🎉 Grok AI integration working successfully!');
    
  } catch (error) {
    console.error('❌ Grok AI Test Failed:', error.response?.data || error.message);
  }
}

testGrokAI();