@echo off
echo Restarting backend with AI chatbot...

cd backend

echo Stopping any existing backend processes...
taskkill /f /im node.exe 2>nul

echo Starting backend with AI routes...
start /B npm run dev

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Testing AI chatbot endpoint...
curl -X POST http://localhost:5000/api/student-chat/chat -H "Content-Type: application/json" -d "{\"message\": \"Hello\", \"context\": \"learning\"}"

echo.
echo Backend restarted with AI chatbot support!
pause