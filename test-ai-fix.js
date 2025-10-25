const axios = require('axios');

// Test different AI services
async function testAIServices() {
  console.log('🔍 Testing AI Services...\n');

  // Test 1: Gemini API
  console.log('1. Testing Gemini API...');
  try {
    const { GoogleGenerativeAI } = require('@google/generative-ai');
    const genAI = new GoogleGenerativeAI('AIzaSyCtA4nLCbITgtn87LEFVsigWVvnER2biv8');
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    
    const result = await model.generateContent("Say hello");
    const response = await result.response;
    console.log('✅ Gemini API working:', response.text().substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ Gemini API failed:', error.message);
  }

  // Test 2: OpenRouter API
  console.log('\n2. Testing OpenRouter API...');
  try {
    const response = await axios.post('https://openrouter.ai/api/v1/chat/completions', {
      model: 'openai/gpt-4o-mini',
      messages: [{ role: 'user', content: 'Say hello' }],
      temperature: 0.7,
      max_tokens: 50
    }, {
      headers: {
        'Authorization': 'Bearer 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',
        'Content-Type': 'application/json'
      },
      timeout: 10000
    });
    
    console.log('✅ OpenRouter API working:', response.data.choices[0].message.content);
  } catch (error) {
    console.log('❌ OpenRouter API failed:', error.response?.data || error.message);
  }

  // Test 3: Local Ollama
  console.log('\n3. Testing Local Ollama...');
  try {
    const response = await axios.post('http://localhost:11434/api/generate', {
      model: 'llama3.2:3b',
      prompt: 'Say hello',
      stream: false
    }, { timeout: 5000 });
    
    console.log('✅ Ollama working:', response.data.response.substring(0, 50) + '...');
  } catch (error) {
    console.log('❌ Ollama failed:', error.message);
  }

  console.log('\n🔧 Recommendations:');
  console.log('- If Gemini works: Use Gemini as primary AI');
  console.log('- If OpenRouter works: Use OpenRouter as backup');
  console.log('- If Ollama works: Use local AI for privacy');
  console.log('- If none work: Use fallback responses');
}

testAIServices().catch(console.error);