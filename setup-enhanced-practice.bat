@echo off
echo ========================================
echo   Enhanced Practice System Setup
echo ========================================
echo.

cd backend

echo 🔄 Setting up database tables and sample data...
node setup-practice-system.js

if %errorlevel% neq 0 (
    echo ❌ Database setup failed!
    pause
    exit /b 1
)

echo.
echo ✅ Enhanced Practice System setup completed!
echo.
echo 📋 What's included:
echo    ✓ Admin practice topic management
echo    ✓ Bulk question upload via Excel
echo    ✓ Individual question creation
echo    ✓ Student practice interface
echo    ✓ Configurable practice tests
echo    ✓ Detailed results and analytics
echo    ✓ Practice history tracking
echo.
echo 🌐 Access URLs:
echo    Admin: http://localhost:8080/admin/practice-topics
echo    Student: http://localhost:8080/student/practice-topics
echo.
echo 📝 Sample topics created:
echo    - JavaScript Fundamentals
echo    - Java Programming  
echo    - Python Basics
echo    - Data Structures
echo    - Algorithms
echo.
pause