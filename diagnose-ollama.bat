@echo off
echo 🔍 Ollama Diagnostic Tool
echo =======================
echo.

echo 📋 Step 1: Checking Ollama installation...
ollama --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama is installed
    ollama --version
) else (
    echo ❌ Ollama is not installed
    echo 💡 Install from: https://ollama.ai/
    goto :end
)

echo.
echo 📋 Step 2: Checking Ollama service...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama service is running on port 11434
) else (
    echo ❌ Ollama service is not running
    echo 🔧 Starting Ollama service...
    start /B ollama serve
    echo ⏳ Waiting 5 seconds for service to start...
    timeout /t 5 /nobreak >nul
)

echo.
echo 📋 Step 3: Checking available models...
ollama list
echo.

echo 📋 Step 4: Checking for llama3.2:3b model...
ollama list | findstr "llama3.2:3b" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Model llama3.2:3b is available
) else (
    echo ❌ Model llama3.2:3b not found
    echo 📥 Would you like to download it? (This may take several minutes)
    set /p choice="Download llama3.2:3b? (y/n): "
    if /i "%choice%"=="y" (
        echo 📥 Downloading model...
        ollama pull llama3.2:3b
    )
)

echo.
echo 📋 Step 5: Testing Ollama API directly...
echo 🧪 Sending test request to Ollama...
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\":\"llama3.2:3b\",\"prompt\":\"What is an array in programming? Give a brief answer.\",\"stream\":false}" -o ollama_test_response.json 2>nul

if exist ollama_test_response.json (
    echo ✅ Ollama API responded
    echo 📄 Response content:
    type ollama_test_response.json
    del ollama_test_response.json
) else (
    echo ❌ Ollama API did not respond
)

echo.
echo 📋 Step 6: Testing through backend API...
cd "MCQ - Platform\backend"
node -e "
const axios = require('axios');

async function testBackendOllama() {
  try {
    console.log('🧪 Testing backend offline mode...');
    const response = await axios.post('http://localhost:5000/api/student-chat/chat', {
      message: 'What is an array?',
      context: 'ai-assistant',
      llmMode: 'offline'
    });
    
    console.log('✅ Backend responded');
    console.log('📊 Source:', response.data.source);
    console.log('📝 Fallback:', response.data.fallback || false);
    console.log('📄 Response preview:', response.data.response.substring(0, 150) + '...');
    
  } catch (error) {
    console.log('❌ Backend error:', error.message);
  }
}

testBackendOllama();
"

:end
echo.
echo 🎯 Diagnostic Complete!
echo.
echo 💡 If offline mode still shows fallback:
echo    1. Make sure Ollama service is running: ollama serve
echo    2. Ensure model is downloaded: ollama pull llama3.2:3b
echo    3. Restart your backend server
echo    4. Test again in AI Assistant
echo.
pause