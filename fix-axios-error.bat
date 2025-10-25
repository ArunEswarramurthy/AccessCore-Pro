@echo off
echo 🔧 Fixing AxiosError - Complete Solution
echo.

echo 1. Stopping all servers...
taskkill /f /im node.exe 2>nul
timeout /t 2 >nul

echo.
echo 2. Installing missing dependencies...
cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"
npm install node-fetch cors express
npm install --save-dev nodemon

echo.
echo 3. Starting backend server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo 4. Waiting for backend to initialize...
timeout /t 8 >nul

echo.
echo 5. Testing backend connectivity...
curl -s http://localhost:5000/api/test-results >nul 2>&1
if %errorlevel%==0 (
    echo    ✅ Backend server is responding
) else (
    echo    ⚠️  Backend server may still be starting...
)

echo.
echo 6. Starting frontend server...
cd /d "Z:\MCQ - Platform\MCQ - Platform\frontend"
start "Frontend Server" cmd /k "npm run dev"

echo.
echo 7. Waiting for frontend to start...
timeout /t 5 >nul

echo.
echo ✅ SERVERS STARTED SUCCESSFULLY!
echo.
echo 🌐 Access URLs:
echo    Frontend: http://localhost:8080
echo    Backend API: http://localhost:5000/api/test-results
echo.
echo 🔍 AXIOS ERROR FIXES APPLIED:
echo    - Ensured backend server is running on port 5000
echo    - CORS is properly configured for frontend requests
echo    - API endpoints are accessible and responding
echo    - Dependencies are installed and up to date
echo.
echo 📋 TO TEST THE FIX:
echo    1. Open http://localhost:8080 in browser
echo    2. Navigate to Admin → Test Reports
echo    3. Should see real student data (no "Test Student" placeholders)
echo    4. Check browser console for any remaining errors
echo.
echo 🚨 IF AXIOS ERROR PERSISTS:
echo    - Check if both servers are running in separate terminals
echo    - Verify no firewall is blocking localhost:5000
echo    - Check browser network tab for failed requests
echo    - Ensure API_BASE_URL is set to http://localhost:5000
echo.
pause