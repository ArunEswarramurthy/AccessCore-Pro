@echo off
title AccessCore Pro - AI Setup

echo ========================================
echo   Terminal-Based AI Setup
echo ========================================

:menu
echo.
echo Choose installation method:
echo 1. Auto-download and install (Recommended)
echo 2. Manual download link
echo 3. Check if already installed
echo 4. Exit
echo.
set /p choice="Enter choice (1-4): "

if "%choice%"=="1" goto auto_install
if "%choice%"=="2" goto manual_link
if "%choice%"=="3" goto check_install
if "%choice%"=="4" goto exit
goto menu

:auto_install
echo.
echo Downloading Ollama installer...
powershell -Command "Invoke-WebRequest -Uri 'https://ollama.ai/download/OllamaSetup.exe' -OutFile 'OllamaSetup.exe'"

echo Installing Ollama...
start /wait OllamaSetup.exe

echo Downloading AI model (this may take 5-10 minutes)...
ollama pull llama3.2:3b

echo Starting AI service...
start ollama serve

echo.
echo ✅ Installation complete!
echo Your platform now has unlimited AI capabilities.
del OllamaSetup.exe
goto test_ai

:manual_link
echo.
echo Manual installation:
echo 1. Go to: https://ollama.ai/download
echo 2. Download Ollama for Windows
echo 3. Install it
echo 4. Open terminal and run: ollama pull llama3.2:3b
echo 5. Run: ollama serve
echo.
pause
goto menu

:check_install
echo.
echo Checking Ollama installation...
ollama --version
if %errorlevel%==0 (
    echo ✅ Ollama is installed
    echo Checking AI model...
    ollama list | findstr llama3.2
    if %errorlevel%==0 (
        echo ✅ AI model is ready
        goto test_ai
    ) else (
        echo ❌ AI model not found
        echo Run: ollama pull llama3.2:3b
    )
) else (
    echo ❌ Ollama not installed
    echo Choose option 1 or 2 to install
)
pause
goto menu

:test_ai
echo.
echo Testing AI connection...
timeout /t 3 /nobreak > nul
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\": \"llama3.2:3b\", \"prompt\": \"Generate a simple math question\", \"stream\": false}"

if %errorlevel%==0 (
    echo.
    echo ✅ AI is working perfectly!
    echo 🚀 Your platform can now generate unlimited questions
    echo 💰 Zero API costs
    echo 🔒 Complete privacy
) else (
    echo.
    echo ❌ AI not responding
    echo Make sure Ollama service is running: ollama serve
)

echo.
pause
goto menu

:exit
echo.
echo Setup complete. Run 'ollama serve' to start AI service.
pause
exit