@echo off
echo Fixing AI Assistant with new API key...

cd backend

echo Killing existing Node processes...
taskkill /f /im node.exe 2>nul

echo Starting backend server with updated API key...
start "Backend Server" cmd /k "npm run dev"

echo.
echo ✅ OpenRouter API key updated
echo ✅ Backend server restarted
echo.
echo Test AI Assistant at: http://localhost:8080/student/compiler
pause