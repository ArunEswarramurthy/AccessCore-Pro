require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listAvailableModels() {
  console.log('🔍 Checking available Gemini models...\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.log('❌ GEMINI_API_KEY not found in .env file');
    return;
  }
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try different model names that are commonly available
    const modelsToTry = [
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-pro',
      'gemini-pro-vision',
      'text-bison-001',
      'gemini-1.0-pro'
    ];
    
    console.log('🧪 Testing different model names...\n');
    
    for (const modelName of modelsToTry) {
      try {
        console.log(`Testing: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        const result = await model.generateContent("Say hello");
        const response = await result.response.text();
        
        console.log(`✅ ${modelName} - WORKS! Response: ${response.substring(0, 50)}...`);
        break; // Stop at first working model
        
      } catch (error) {
        console.log(`❌ ${modelName} - ${error.message.split(':')[0]}`);
      }
    }
    
  } catch (error) {
    console.log('❌ General error:', error.message);
  }
}

listAvailableModels();