@echo off
echo 🧪 Testing API Endpoint - Simple Test
echo.

echo 1. Testing if backend server is running...
curl -s http://localhost:5000/api/health
if %errorlevel%==0 (
    echo    ✅ Backend server is responding
) else (
    echo    ❌ Backend server is not running
    echo    Starting backend server...
    cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"
    start "Backend Server" cmd /k "npm run dev"
    echo    Waiting for server to start...
    timeout /t 8 >nul
)

echo.
echo 2. Testing test-results endpoint...
curl -s http://localhost:5000/api/test-results
if %errorlevel%==0 (
    echo    ✅ API endpoint is accessible
) else (
    echo    ❌ API endpoint failed
)

echo.
echo 3. Testing with verbose output...
curl -v http://localhost:5000/api/test-results

echo.
echo 📋 TROUBLESHOOTING STEPS:
echo    1. Ensure backend server is running on port 5000
echo    2. Check if MySQL database is connected
echo    3. Verify CORS is configured for localhost:8080
echo    4. Check browser network tab for specific error details
echo.
pause