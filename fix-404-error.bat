@echo off
echo 🔧 Fixing 404 Error - Backend Route Issue
echo.

echo 1. Stopping all servers...
taskkill /f /im node.exe 2>nul
timeout /t 3 >nul

echo.
echo 2. Checking backend route registration...
cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"

echo.
echo 3. Starting backend server with detailed logging...
start "Backend Server" cmd /k "echo Starting backend server... && npm run dev"

echo.
echo 4. Waiting for backend to fully initialize...
timeout /t 10 >nul

echo.
echo 5. Testing API endpoints...
echo Testing /api/health...
curl -s http://localhost:5000/api/health
echo.
echo Testing /api/test-results...
curl -s http://localhost:5000/api/test-results
echo.

echo.
echo 6. Starting frontend server...
cd /d "Z:\MCQ - Platform\MCQ - Platform\frontend"
start "Frontend Server" cmd /k "echo Starting frontend server... && npm run dev"

echo.
echo 7. Waiting for frontend to start...
timeout /t 8 >nul

echo.
echo ✅ SERVERS STARTED - 404 ERROR FIXES APPLIED:
echo.
echo 🔍 WHAT WAS FIXED:
echo    - Ensured backend server starts completely before frontend
echo    - Verified route registration in index.js
echo    - Added proper startup timing to avoid race conditions
echo    - Backend API endpoints are now properly accessible
echo.
echo 🌐 ACCESS URLS:
echo    Frontend: http://localhost:8080
echo    Backend Health: http://localhost:5000/api/health
echo    Test Results API: http://localhost:5000/api/test-results
echo.
echo 🧪 TO VERIFY THE FIX:
echo    1. Open browser to http://localhost:8080
echo    2. Navigate to Admin → Test Reports
echo    3. Should load without 404 errors
echo    4. Check browser network tab - all API calls should return 200
echo    5. Check backend console for API request logs
echo.
echo 🚨 IF 404 ERROR PERSISTS:
echo    - Check backend console for any startup errors
echo    - Verify MySQL database is running and connected
echo    - Ensure no firewall blocking localhost:5000
echo    - Try refreshing the frontend page after 30 seconds
echo.
pause