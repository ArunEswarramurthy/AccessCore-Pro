@echo off
echo ========================================
echo Testing Publish/Unpublish Functionality
echo ========================================
echo.

echo 1. Starting servers...
cd backend
start "Backend Server" cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
timeout /t 8 /nobreak >nul

echo 2. Opening test pages...
start "" "http://localhost:8080/admin/courses"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/student/courses"

echo.
echo ========================================
echo Test Instructions:
echo ========================================
echo.
echo 1. Go to Admin Course Management
echo 2. Create a new course with modules and content
echo 3. Click "Publish" button - course should show as "Published"
echo 4. Go to Student Courses - course should appear in available courses
echo 5. Click "Unpublish" button - course should show as "Draft"
echo 6. Refresh Student Courses - course should disappear from available courses
echo 7. If enrolled, course should also disappear from "My Learning"
echo.
echo Expected Behavior:
echo - Published courses: Visible to students
echo - Unpublished courses: Only visible to admins
echo - Real-time status updates with success messages
echo.
pause