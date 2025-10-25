@echo off
echo 🚀 Setting up Complete Course Management System...

cd backend

echo 📊 Step 1: Fixing database schema...
node ../fix-course-database-schema.js

echo 🎓 Step 2: Creating sample course...
node ../create-sample-course.js

echo 📢 Step 3: Publishing sample course...
node ../publish-sample-course.js

echo 🧪 Step 4: Testing system...
node ../simple-course-test.js

echo 🚀 Step 5: Starting servers...
start "Backend Server" cmd /k "npm run dev"
timeout /t 5 /nobreak > nul

cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ Course Management System Ready!
echo.
echo 📱 Access Points:
echo 🔧 Admin: http://localhost:8080/admin/courses
echo 🎓 Student: http://localhost:8080/student/courses
echo 📊 API: http://localhost:5000/api/health
echo.
echo 🎯 Sample Course Available:
echo "Complete Web Development Bootcamp" with 5 modules and 15 lessons
echo.

pause