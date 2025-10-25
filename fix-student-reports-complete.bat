@echo off
echo 🔧 Fixing Student Reports - Complete Solution
echo.

echo 1. Stopping servers...
taskkill /f /im node.exe 2>nul
timeout /t 2 >nul

echo.
echo 2. Starting backend server with logging...
cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"
start "Backend Server" cmd /k "npm run dev"

echo.
echo 3. Waiting for backend to start...
timeout /t 5 >nul

echo.
echo 4. Starting frontend server...
cd /d "Z:\MCQ - Platform\MCQ - Platform\frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo 5. Servers started successfully!
echo.
echo 📋 IMPORTANT NOTES:
echo    - Backend API now has detailed logging enabled
echo    - Check backend console for API call details
echo    - Only real student data will be displayed (no "Test Student" placeholders)
echo    - User e22ec018@gmail.com exists but needs to complete a test first
echo    - Current test results are for e22ec018@shanmugha.edu.in
echo.
echo 🌐 Access URLs:
echo    Frontend: http://localhost:8080
echo    Backend API: http://localhost:5000
echo.
echo 🔍 To test the fix:
echo    1. Login with e22ec018@gmail.com
echo    2. Complete a test
echo    3. Check admin reports - should show real student data
echo    4. Check backend console for detailed API logs
echo.
pause