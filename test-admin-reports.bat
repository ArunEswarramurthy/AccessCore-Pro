@echo off
echo Testing Admin Test Reports Functionality...
echo.

echo Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"
echo.

echo Waiting for server to start...
timeout /t 8 /nobreak > nul

echo Testing API endpoints...
echo.

echo 1. Testing test results endpoint...
curl -s "http://localhost:5000/api/test-results" | findstr "success"
echo.

echo 2. Testing Excel download endpoint...
curl -s -I "http://localhost:5000/api/test-results/download-excel" | findstr "200\|404"
echo.

echo 3. Testing admin test results endpoint...
curl -s "http://localhost:5000/api/admin/test-results/test123/students" | findstr "success"
echo.

echo 4. Testing reports endpoint...
curl -s "http://localhost:5000/api/reports/test-results" | findstr "success"
echo.

echo Starting frontend...
cd ..\frontend
start "Frontend Server" cmd /k "npm run dev"
echo.

echo Waiting for frontend to start...
timeout /t 5 /nobreak > nul

echo.
echo ✅ Test completed!
echo.
echo Frontend: http://localhost:8080/admin/test-reports
echo Backend API: http://localhost:5000/api/test-results
echo.
echo Press any key to exit...
pause > nul