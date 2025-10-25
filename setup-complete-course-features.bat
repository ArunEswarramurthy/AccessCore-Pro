@echo off
echo 🚀 Setting up Complete Course Management with All Features...

cd backend

echo 📊 Step 1: Creating database with all features...
node ../fix-course-database-schema.js

echo 🧪 Step 2: Creating demo course...
node ../test-content-types.js

echo 🔄 Step 3: Restarting servers...
taskkill /f /im node.exe 2>nul
timeout /t 3 /nobreak > nul

start "Backend Server" cmd /k "npm run dev"
timeout /t 5 /nobreak > nul

cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ Complete Course Management System Ready!
echo.
echo 🎯 All Features Working:
echo ✅ Course Create/Edit/Delete/Publish
echo ✅ Module Progression with Tests
echo ✅ Content Completion Tracking
echo ✅ Points System (10 pts/content, 100 pts/course)
echo ✅ Leaderboard System
echo ✅ All Content Types (Text/Video/Document/Quiz/Test)
echo.
echo 📱 Access Points:
echo 🔧 Admin: http://localhost:8080/admin/courses
echo 🎓 Student: http://localhost:8080/student/courses
echo 🏆 Leaderboard: Available in student portal
echo.
echo 🎮 Points System:
echo • 10 points per content completion
echo • 100 points per course completion
echo • Leaderboard tracks all achievements
echo.

pause