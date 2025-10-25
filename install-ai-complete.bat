@echo off
echo ========================================
echo   Auto-Installing AI for AccessCore Pro
echo ========================================

echo Downloading Ollama...
curl -L https://ollama.ai/download/OllamaSetup.exe -o OllamaSetup.exe

echo Installing Ollama...
start /wait OllamaSetup.exe /S

echo Waiting for installation...
timeout /t 10 /nobreak > nul

echo Downloading AI model (2GB)...
ollama pull llama3.2:3b

echo Starting AI service...
start /B ollama serve

echo Waiting for service to start...
timeout /t 5 /nobreak > nul

echo Testing AI...
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\": \"llama3.2:3b\", \"prompt\": \"Hello\", \"stream\": false}"

echo.
echo ✅ AI Setup Complete!
echo 🚀 Unlimited question generation ready
echo 💰 Zero API costs forever
echo.
del OllamaSetup.exe
pause