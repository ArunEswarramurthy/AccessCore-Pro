@echo off
echo ========================================
echo Testing Course Management Functionality
echo ========================================
echo.

echo 1. Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo 2. Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
timeout /t 5 /nobreak >nul

echo 3. Opening course management pages...
timeout /t 8 /nobreak >nul
start "" "http://localhost:8080/admin/courses"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/student/courses"

echo.
echo ========================================
echo Course Management Test Started!
echo ========================================
echo.
echo Admin Course Management: http://localhost:8080/admin/courses
echo Student Courses: http://localhost:8080/student/courses
echo.
echo Test the following features:
echo - Create courses with different content types
echo - Add modules and content (text, video, quiz, test, coding)
echo - Enroll in courses as a student
echo - Expand/collapse course content
echo - Take quizzes and tests
echo - Try coding challenges
echo.
pause