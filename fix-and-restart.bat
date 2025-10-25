@echo off
echo Fixing database and restarting server...

REM Kill existing node processes
taskkill /F /IM node.exe 2>nul

REM Wait a moment
timeout /t 2 >nul

echo Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo Backend server started!
echo.
echo The system is now ready to test.
echo Navigate to http://localhost:8080/ai-practice to test the AI Practice Generator.
echo.
pause