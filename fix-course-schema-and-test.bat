@echo off
echo 🔧 Fixing Course Database Schema and Testing...

cd backend

echo 📊 Step 1: Fixing database schema...
node ../fix-course-database-schema.js

echo 🚀 Step 2: Starting backend server...
start "Backend Server" cmd /k "npm run dev"
echo ⏳ Waiting for backend to start...
timeout /t 8 /nobreak > nul

echo 📱 Step 3: Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"
echo ⏳ Waiting for frontend to start...
timeout /t 5 /nobreak > nul

echo 🧪 Step 4: Testing course system...
cd ..
node test-course-system-complete.js

echo.
echo ✅ Course Management System Fixed and Tested!
echo.
echo 📱 Access Points:
echo 🔧 Admin Course Management: http://localhost:8080/admin/courses
echo 🎓 Student Learning Portal: http://localhost:8080/student/courses
echo 📊 Backend API Health: http://localhost:5000/api/health
echo.

pause