@echo off
echo 🧪 Testing Offline LLM (Ollama) Integration
echo =========================================
echo.

echo 📋 Step 1: Checking if Ollama is running...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama is running on port 11434
) else (
    echo ❌ Ollama is not running
    echo 💡 To install and setup Ollama:
    echo    1. Download from: https://ollama.ai/
    echo    2. Install and start service
    echo    3. Run: ollama pull llama3.2:3b
    echo    4. Verify: ollama list
    echo.
    goto :test_api
)

echo.
echo 📋 Step 2: Checking available models...
curl -s http://localhost:11434/api/tags

echo.
echo 📋 Step 3: Testing Ollama chat functionality...
cd "MCQ - Platform\backend"

:test_api
echo.
echo 📋 Step 4: Testing AI Assistant API with offline mode...
node -e "
const axios = require('axios');

async function testOfflineLLM() {
  try {
    console.log('💻 Testing Offline Mode...');
    const response = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'Explain arrays in programming briefly',
      context: 'ai-assistant',
      llmMode: 'offline'
    });
    
    if (response.data.success) {
      console.log('✅ Offline Mode Response Received');
      console.log('📊 Source:', response.data.source);
      console.log('📝 Response Length:', response.data.response.length, 'characters');
      
      if (response.data.fallback) {
        console.log('⚠️  Using fallback (Ollama not available)');
      } else {
        console.log('🎉 Ollama LLM working correctly!');
      }
      
      console.log('\\n📖 Sample Response:');
      console.log(response.data.response.substring(0, 200) + '...');
    }
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('🔧 Make sure backend server is running on port 5000');
    }
  }
}

testOfflineLLM();
"

echo.
echo 🎯 Test Complete!
echo.
echo 💡 Expected Results:
echo    ✅ If Ollama running: Source should be 'local-llm'
echo    ⚠️  If Ollama not running: Source should be 'fallback' with setup instructions
echo    ✅ Frontend toggle should work at: http://localhost:8080/student/ai-assistant
echo.
echo 🔧 Setup Ollama (if needed):
echo    1. Download: https://ollama.ai/
echo    2. Install and start service
echo    3. Pull model: ollama pull llama3.2:3b
echo    4. Verify: ollama list
echo.
pause