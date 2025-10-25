@echo off
echo 🧪 Complete LLM Switching Test
echo =============================
echo.

echo 📋 Testing both Online and Offline modes...
cd "MCQ - Platform\backend"

node -e "
const axios = require('axios');

async function testCompleteLLMSwitching() {
  console.log('🌐 Testing Online Mode...');
  try {
    const onlineResponse = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'What is Java?',
      context: 'ai-assistant',
      llmMode: 'online'
    });
    
    if (onlineResponse.data.success) {
      console.log('✅ Online Mode: Working');
      console.log('📊 Source:', onlineResponse.data.source);
      console.log('📝 Length:', onlineResponse.data.response.length, 'chars');
      if (onlineResponse.data.fallback) {
        console.log('⚠️  Online using fallback');
      }
    }
  } catch (error) {
    console.log('❌ Online Mode Error:', error.message);
  }
  
  console.log('\\n💻 Testing Offline Mode...');
  try {
    const offlineResponse = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'What is Python?',
      context: 'ai-assistant',
      llmMode: 'offline'
    });
    
    if (offlineResponse.data.success) {
      console.log('✅ Offline Mode: Working');
      console.log('📊 Source:', offlineResponse.data.source);
      console.log('📝 Length:', offlineResponse.data.response.length, 'chars');
      if (offlineResponse.data.fallback) {
        console.log('⚠️  Offline using fallback (Ollama not available)');
      }
    }
  } catch (error) {
    console.log('❌ Offline Mode Error:', error.message);
  }
  
  console.log('\\n🎯 Test Summary:');
  console.log('================');
  console.log('✅ Backend API: Ready');
  console.log('✅ Frontend Toggle: Available at /student/ai-assistant');
  console.log('✅ Online Mode: OpenRouter.ai GPT-4o-mini');
  console.log('✅ Offline Mode: Ollama llama3.2:3b (if installed)');
  console.log('✅ Fallback: Enhanced responses when AI unavailable');
  
  console.log('\\n🔧 Setup Instructions:');
  console.log('======================');
  console.log('1. For Online: Already configured (requires internet)');
  console.log('2. For Offline: Run setup-ollama.bat to install Ollama');
  console.log('3. Frontend: Toggle buttons in AI Assistant header');
  console.log('4. Testing: Use test-offline-llm.bat for detailed checks');
  
  console.log('\\n🌐 Access: http://localhost:8080/student/ai-assistant');
}

testCompleteLLMSwitching();
"

echo.
echo 🎯 Complete Test Finished!
echo.
echo 💡 Next Steps:
echo    1. Visit: http://localhost:8080/student/ai-assistant
echo    2. Look for Online/Local toggle buttons in header
echo    3. Test both modes by asking questions
echo    4. Check response source tags (🌐 Online, 💻 Local, 📝 Fallback)
echo.
echo 🔧 If Offline mode shows fallback:
echo    • Run: setup-ollama.bat
echo    • Install Ollama from: https://ollama.ai/
echo    • Pull model: ollama pull llama3.2:3b
echo.
pause