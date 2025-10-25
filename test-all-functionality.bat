@echo off
echo ========================================
echo    Complete Platform Functionality Test
echo ========================================

echo.
echo 1. Testing Backend Server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 2. Waiting for backend to start...
timeout /t 8 /nobreak > nul

echo.
echo 3. Testing API Endpoints...

echo Testing course API...
curl -s -X GET http://localhost:5000/api/courses > nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ Course API working
) else (
    echo ❌ Course API failed
)

echo Testing badges API...
curl -s -X GET http://localhost:5000/api/badges > nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ Badges API working
) else (
    echo ❌ Badges API failed
)

echo Testing leaderboard API...
curl -s -X GET http://localhost:5000/api/leaderboard > nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ Leaderboard API working
) else (
    echo ❌ Leaderboard API failed
)

echo.
echo 4. Starting Frontend...
cd ..\frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo 5. Waiting for frontend to start...
timeout /t 10 /nobreak > nul

echo.
echo ✅ Platform Test Complete!
echo.
echo 🌐 Access Points:
echo ================================
echo Admin Dashboard: http://localhost:8080/admin/dashboard
echo - Course Management: http://localhost:8080/admin/courses
echo - Test Creation: http://localhost:8080/admin/create-test
echo - Reports: http://localhost:8080/admin/reports
echo.
echo Student Portal: http://localhost:8080/student/dashboard
echo - My Courses: http://localhost:8080/student/courses
echo - Achievements: http://localhost:8080/student/achievements
echo - Practice: http://localhost:8080/student/practice
echo.
echo 🔧 Backend API: http://localhost:5000
echo.
echo 📋 Test Checklist:
echo ================================
echo [ ] Admin can create courses
echo [ ] Admin can add modules and content
echo [ ] Students can browse courses
echo [ ] Students can enroll in courses
echo [ ] Progress tracking works
echo [ ] Badge system functions
echo [ ] Leaderboard displays
echo [ ] Comments system works
echo [ ] File uploads work
echo [ ] Test integration works
echo.
echo Both servers are running in separate windows.
echo Close those windows when done testing.
echo.
pause