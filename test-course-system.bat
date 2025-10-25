@echo off
echo ========================================
echo    Testing Course Management System
echo ========================================

echo.
echo 1. Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 2. Waiting for server to start...
timeout /t 5 /nobreak > nul

echo.
echo 3. Testing API endpoints...
curl -X GET http://localhost:5000/api/courses 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ Course API is working
) else (
    echo ❌ Course API failed
)

echo.
echo 4. Starting frontend...
cd ..\frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ Course Management System Test Complete!
echo.
echo Access Points:
echo - Admin Course Management: http://localhost:8080/admin/courses
echo - Student Courses: http://localhost:8080/student/courses
echo - Student Achievements: http://localhost:8080/student/achievements
echo.
echo Both servers are running in separate windows.
echo Close those windows when done testing.
echo.
pause