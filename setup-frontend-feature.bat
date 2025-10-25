@echo off
echo ========================================
echo   Frontend Development Feature Setup
echo ========================================
echo.

echo 🔄 Step 1: Running database migration...
cd backend
node run-frontend-migration.js
if %errorlevel% neq 0 (
    echo ❌ Migration failed!
    pause
    exit /b 1
)

echo.
echo 🔄 Step 2: Creating sample test data...
cd ..
node create-frontend-test-data.js
if %errorlevel% neq 0 (
    echo ❌ Test data creation failed!
    pause
    exit /b 1
)

echo.
echo ✅ Frontend Development Feature Setup Complete!
echo.
echo 📋 What was added:
echo    - Frontend section type in create test
echo    - HTML/CSS/JavaScript code editor
echo    - Live preview functionality  
echo    - Reference image upload
echo    - Student test interface
echo    - Admin results viewing
echo.
echo 🚀 Next steps:
echo    1. Start the backend: cd backend && npm run dev
echo    2. Start the frontend: cd frontend && npm run dev
echo    3. Go to http://localhost:8080/admin/create-test
echo    4. Select "Frontend Development" as section type
echo.
pause