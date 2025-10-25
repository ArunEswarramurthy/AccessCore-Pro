@echo off
echo Restarting Backend Server...
taskkill /f /im node.exe 2>nul
timeout /t 2 >nul
cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"
start "Backend Server" cmd /k "npm run dev"
echo Backend server restarted. Check if http://localhost:5000/api/test-results/test works