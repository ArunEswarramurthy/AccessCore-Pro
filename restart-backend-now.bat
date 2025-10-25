@echo off
echo Restarting backend server with frontend routes...

echo Stopping existing processes...
taskkill /f /im node.exe 2>nul

echo Starting backend server...
cd backend
start "Backend Server" cmd /k "echo Backend starting... && npm run dev"

echo Backend server is starting with frontend routes enabled!
echo Wait 5 seconds then test: http://localhost:5000/api/frontend/test
timeout /t 5

echo Testing if routes are working...
curl -s http://localhost:5000/api/frontend/test

pause