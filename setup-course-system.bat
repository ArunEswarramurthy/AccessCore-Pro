@echo off
echo ========================================
echo    Course Management System Setup
echo ========================================

echo.
echo 1. Creating course system database tables...
cd backend
node migrations/create-course-system.js

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Database setup failed
    pause
    exit /b 1
)

echo.
echo 2. Creating uploads directory for course files...
if not exist "uploads\courses" mkdir uploads\courses

echo.
echo ✅ Course Management System Setup Complete!
echo.
echo Features Available:
echo - 📚 Course Creation & Management
echo - 🎯 Module & Content Organization  
echo - 📹 Video Integration (YouTube/Vimeo)
echo - 📄 Document & File Uploads
echo - 🎓 Student Enrollment & Progress Tracking
echo - 💬 Discussion & Comments System
echo - 🏆 Badges & Gamification
echo - 📊 Analytics & Reporting
echo - 🔗 Test Integration
echo.
echo Next Steps:
echo 1. Start the backend: npm run dev
echo 2. Access Admin Panel: http://localhost:8080/admin
echo 3. Create your first course!
echo.
pause