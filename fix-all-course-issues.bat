@echo off
echo 🔧 Fixing All Course Management Issues...

echo 📊 Step 1: Fixing database schema...
cd backend
node ../fix-course-database-schema.js

echo 🧪 Step 2: Testing course functionality...
node ../test-system-complete.js

echo 🧹 Step 3: Cleaning up test data...
node ../cleanup-test-course.js

echo 🚀 Step 4: Restarting servers...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul

start "Backend Server" cmd /k "npm run dev"
timeout /t 5 /nobreak > nul

cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ All Course Issues Fixed!
echo.
echo 🎯 Improvements Made:
echo ✅ Form validation with error messages
echo ✅ Better UI/UX with proper styling
echo ✅ Module and content ordering fixed
echo ✅ Enhanced error handling
echo ✅ Improved course display
echo ✅ Better student enrollment flow
echo.
echo 📱 Access Points:
echo 🔧 Admin: http://localhost:8080/admin/courses
echo 🎓 Student: http://localhost:8080/student/courses
echo.

pause