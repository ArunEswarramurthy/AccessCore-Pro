@echo off
echo ========================================
echo    PRACTICE SYSTEM SETUP
echo ========================================
echo.

echo 🔄 Setting up practice database tables...
cd backend
node migrations/create-practice-tables.js

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Practice setup failed!
    pause
    exit /b 1
)

echo.
echo ✅ Practice system setup completed successfully!
echo.
echo 📋 What's been set up:
echo    - Practice sections table
echo    - Subtitles table  
echo    - Topics table
echo    - Questions table
echo    - Practice results table
echo.
echo 🚀 You can now:
echo    1. Access Admin Practice at: http://localhost:8080/admin/practice
echo    2. Create practice sections with MCQ/Coding topics
echo    3. Upload Excel files with questions
echo    4. Students can access practice at: http://localhost:8080/student/practice
echo.
pause