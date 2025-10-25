@echo off
echo 🔧 Fixing Offline Mode Issues
echo ============================
echo.

echo 📋 Step 1: Checking and starting Ollama...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% neq 0 (
    echo 🔧 Starting Ollama service...
    start /B ollama serve
    echo ⏳ Waiting for service to start...
    timeout /t 8 /nobreak >nul
)

echo 📋 Step 2: Ensuring model is available...
ollama list | findstr "llama3.2:3b" >nul 2>&1
if %errorlevel% neq 0 (
    echo 📥 Pulling llama3.2:3b model...
    ollama pull llama3.2:3b
)

echo 📋 Step 3: Testing Ollama with array question...
echo 🧪 Testing: "What is an array?"
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\":\"llama3.2:3b\",\"prompt\":\"You are a programming tutor. Explain what an array is in programming. Be concise and educational.\",\"stream\":false}" -s | findstr "response" >nul 2>&1

if %errorlevel% equ 0 (
    echo ✅ Ollama is responding correctly
) else (
    echo ❌ Ollama is not responding properly
    echo 🔧 Restarting Ollama service...
    taskkill /f /im ollama.exe >nul 2>&1
    timeout /t 2 /nobreak >nul
    start /B ollama serve
    timeout /t 5 /nobreak >nul
)

echo.
echo 📋 Step 4: Testing backend integration...
cd "MCQ - Platform\backend"
node -e "
const axios = require('axios');

async function quickTest() {
  try {
    const response = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'array',
      llmMode: 'offline'
    }, { timeout: 10000 });
    
    console.log('✅ Backend offline mode working');
    console.log('📊 Source:', response.data.source);
    
    if (response.data.source === 'local-llm') {
      console.log('🎉 Ollama integration successful!');
    } else if (response.data.fallback) {
      console.log('⚠️  Using fallback - Ollama may not be properly connected');
    }
    
  } catch (error) {
    console.log('❌ Backend test failed:', error.message);
  }
}

quickTest();
"

echo.
echo 🎯 Fix Complete!
echo.
echo 💡 Now test offline mode:
echo    1. Go to: http://localhost:8080/student/ai-assistant
echo    2. Click "Local" button in header
echo    3. Ask: "What is an array?"
echo    4. Should get proper Ollama response, not fallback
echo.
echo 🔧 If still showing fallback:
echo    • Run: diagnose-ollama.bat for detailed analysis
echo    • Restart backend server
echo    • Check Ollama is running: ollama list
echo.
pause