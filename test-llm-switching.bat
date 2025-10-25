@echo off
echo 🧪 Testing LLM Switching Functionality
echo =====================================
echo.

cd "MCQ - Platform\backend"

echo 📋 Testing Online LLM Mode...
node -e "
const axios = require('axios');

async function testLLMSwitching() {
  try {
    console.log('🌐 Testing Online Mode...');
    const onlineResponse = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'Explain Java classes briefly',
      context: 'ai-assistant',
      llmMode: 'online'
    });
    
    if (onlineResponse.data.success) {
      console.log('✅ Online Mode Working');
      console.log('📊 Source:', onlineResponse.data.source);
      console.log('📝 Response Length:', onlineResponse.data.response.length, 'characters');
    }
    
    console.log('\\n💻 Testing Offline Mode...');
    const offlineResponse = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'Explain Python functions briefly',
      context: 'ai-assistant',
      llmMode: 'offline'
    });
    
    if (offlineResponse.data.success) {
      console.log('✅ Offline Mode Working');
      console.log('📊 Source:', offlineResponse.data.source);
      console.log('📝 Response Length:', offlineResponse.data.response.length, 'characters');
      
      if (offlineResponse.data.fallback) {
        console.log('⚠️  Using fallback (Local LLM not available)');
      }
    }
    
    console.log('\\n🎯 LLM Switching Test Complete!');
    console.log('\\n💡 Frontend Toggle Status:');
    console.log('   • Online/Offline buttons should be visible in header');
    console.log('   • Green badge for Online, Blue badge for Local');
    console.log('   • Mode selection should affect API calls');
    
  } catch (error) {
    console.log('❌ Error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('🔧 Make sure backend server is running on port 5000');
    }
  }
}

testLLMSwitching();
"

echo.
echo 🎯 Test Complete!
echo.
echo 💡 Expected Results:
echo    ✅ Online mode should work with OpenRouter API
echo    ✅ Offline mode should show fallback message if Ollama not installed
echo    ✅ Frontend should show toggle buttons in AI Assistant header
echo    ✅ Mode indicator should change color (Green=Online, Blue=Local)
echo.
echo 🌐 Test Frontend: http://localhost:8080/student/ai-assistant
echo.
pause