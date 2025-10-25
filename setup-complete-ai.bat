@echo off
echo ========================================
echo   AccessCore Pro - AI Setup Complete
echo ========================================

echo Step 1: Download Ollama
echo Go to: https://ollama.ai/download
echo Install Ollama for Windows
echo.
pause

echo Step 2: Installing Llama 3.2 model...
ollama pull llama3.2:3b
echo.

echo Step 3: Starting Ollama service...
start /B ollama serve
echo Ollama service started in background
echo.

echo Step 4: Testing installation...
timeout /t 5 /nobreak > nul
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\": \"llama3.2:3b\", \"prompt\": \"Hello\", \"stream\": false}"
echo.

echo Step 5: Starting your platform...
cd backend
start /B npm run dev
cd ../frontend  
start /B npm run dev

echo.
echo ✅ Setup Complete!
echo 🚀 Your platform now has unlimited AI
echo 💰 Zero API costs
echo 🔒 Complete privacy
echo.
echo Access your platform at: http://localhost:8080
pause