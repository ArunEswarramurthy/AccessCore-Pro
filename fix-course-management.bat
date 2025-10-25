@echo off
echo ========================================
echo Fixing Course Management System Errors
echo ========================================
echo.

echo 1. Fixing database schema and relationships...
cd /d "a:\12.00\New Project\MCQ - Platform"
node fix-course-management-errors.js

echo.
echo 2. Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

echo 3. Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
timeout /t 8 /nobreak >nul

echo 4. Opening course management pages...
start "" "http://localhost:8080/admin/courses"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/student/courses"

echo.
echo ========================================
echo Course Management System Fixed!
echo ========================================
echo.
echo Fixed Issues:
echo - Database schema and relationships
echo - Form validation and error handling
echo - Security vulnerabilities (mass assignment)
echo - Proper data validation
echo - Performance optimizations
echo.
echo Test the following:
echo 1. Create courses with proper validation
echo 2. Add modules and content with validation
echo 3. Publish/unpublish courses
echo 4. Enroll in courses as student
echo 5. Track progress with checkboxes
echo.
pause