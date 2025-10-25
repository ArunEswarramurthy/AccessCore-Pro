@echo off
echo Fixing Gemini AI model issue...

cd backend

echo Killing existing Node processes...
taskkill /f /im node.exe 2>nul

echo Starting backend server with updated Gemini model...
start "Backend Server" cmd /k "npm run dev"

echo.
echo ✅ Gemini model updated from gemini-pro to gemini-1.5-flash
echo ✅ Backend server restarted
echo.
echo Test the AI Assistant at: http://localhost:8080/student/compiler
pause