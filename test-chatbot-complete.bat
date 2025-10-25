@echo off
echo ========================================
echo   Testing AI Chatbot System
echo ========================================

echo Step 1: Check if Ollama is running...
curl -s http://localhost:11434/api/tags > nul
if %errorlevel%==0 (
    echo ✅ Ollama is running
) else (
    echo ❌ Ollama not running
    echo Starting Ollama...
    start /B ollama serve
    timeout /t 3 /nobreak > nul
)

echo.
echo Step 2: Check if backend is running...
curl -s http://localhost:5000/api/health > nul
if %errorlevel%==0 (
    echo ✅ Backend is running
) else (
    echo ❌ Backend not running
    echo Please start backend: cd backend && npm run dev
    pause
    exit
)

echo.
echo Step 3: Testing chatbot endpoint...
cd backend
node test-chatbot.js

echo.
echo Step 4: Frontend test instructions:
echo 1. Go to http://localhost:8080
echo 2. Navigate to Student Dashboard
echo 3. Click the floating chat button (bottom-right)
echo 4. Type: "Help me with JavaScript"
echo 5. Check if you get an AI response

pause