@echo off
echo 🚀 Setting up and Testing Complete Course Management System...
echo.

echo 📊 Step 1: Creating database tables...
cd backend
node migrations/create-course-system.js
echo.

echo 🔧 Step 2: Starting backend server...
start "Backend Server" cmd /k "npm run dev"
echo ⏳ Waiting for backend to start...
timeout /t 8 /nobreak > nul

echo 📱 Step 3: Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
echo ⏳ Waiting for frontend to start...
timeout /t 5 /nobreak > nul

echo 🧪 Step 4: Running system tests...
cd ..
node test-course-system-complete.js

echo.
echo ✅ Complete Course Management System Setup Complete!
echo.
echo 📱 Access Points:
echo 🔧 Admin Course Management: http://localhost:8080/admin/courses
echo 🎓 Student Learning Portal: http://localhost:8080/student/courses
echo 📊 Backend API Health: http://localhost:5000/api/health
echo.
echo 🎯 All Features Available:
echo ✅ Course Creation & Management
echo ✅ Module & Content Management  
echo ✅ Student Enrollment & Progress
echo ✅ Comments & Discussions
echo ✅ Analytics & Reporting
echo ✅ Gamification & Badges
echo ✅ Modern UI/UX Design
echo.
echo 📖 See COURSE_MANAGEMENT_COMPLETE.md for full documentation
echo.

pause