@echo off
echo 🚀 Ollama Setup for Offline LLM
echo ==============================
echo.

echo 📋 Step 1: Checking if Ollama is installed...
ollama --version >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama is installed
    ollama --version
) else (
    echo ❌ Ollama is not installed
    echo.
    echo 💡 Please install Ollama:
    echo    1. Go to: https://ollama.ai/
    echo    2. Download and install for Windows
    echo    3. Run this script again after installation
    echo.
    pause
    exit /b 1
)

echo.
echo 📋 Step 2: Checking if Ollama service is running...
curl -s http://localhost:11434/api/tags >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama service is running
) else (
    echo ❌ Ollama service is not running
    echo 🔧 Starting Ollama service...
    start /B ollama serve
    timeout /t 5 /nobreak >nul
)

echo.
echo 📋 Step 3: Checking for required model (llama3.2:3b)...
ollama list | findstr "llama3.2:3b" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Model llama3.2:3b is available
) else (
    echo ❌ Model llama3.2:3b not found
    echo 📥 Downloading model (this may take a few minutes)...
    ollama pull llama3.2:3b
    if %errorlevel% equ 0 (
        echo ✅ Model downloaded successfully
    ) else (
        echo ❌ Failed to download model
        echo 💡 Try manually: ollama pull llama3.2:3b
    )
)

echo.
echo 📋 Step 4: Testing Ollama functionality...
echo 🧪 Sending test prompt...
curl -s -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\":\"llama3.2:3b\",\"prompt\":\"What is 2+2?\",\"stream\":false}" | findstr "response" >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Ollama is working correctly
) else (
    echo ❌ Ollama test failed
    echo 💡 Try restarting Ollama service
)

echo.
echo 🎯 Setup Complete!
echo.
echo 💡 Available models:
ollama list

echo.
echo 🌐 Now you can use offline mode in AI Assistant:
echo    • Go to: http://localhost:8080/student/ai-assistant
echo    • Click the "Local" button in the header
echo    • Ask questions and get responses from local LLM
echo.
echo 🔧 Troubleshooting:
echo    • If offline mode shows fallback, restart this script
echo    • Make sure Ollama service is running: ollama serve
echo    • Check available models: ollama list
echo.
pause