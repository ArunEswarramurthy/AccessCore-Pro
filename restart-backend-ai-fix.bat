@echo off
echo Restarting backend with AI Assistant fix...

cd backend

echo Killing existing Node processes...
taskkill /f /im node.exe 2>nul

echo Starting backend server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo Backend server restarted!
echo AI Assistant should now work at: http://localhost:8080/student/compiler
echo.
pause