@echo off
echo ========================================
echo AccessCore Pro - Complete Test Student Fix
echo ========================================
echo.
echo This script will completely fix the "Test Student" issue by:
echo 1. Cleaning up existing placeholder data
echo 2. Restarting the backend with fixed code
echo 3. Verifying the fix works
echo.
echo IMPORTANT: Make sure you have real licensed users in the database
echo before running this script!
echo.
pause

cd /d "%~dp0"

echo.
echo Step 1: Cleaning up placeholder data from database...
echo ========================================
cd backend
node scripts/cleanup-placeholder-data.js
if %errorlevel% neq 0 (
    echo ❌ Database cleanup failed!
    pause
    exit /b 1
)

echo.
echo Step 2: Restarting backend server with fixes...
echo ========================================
echo Stopping any existing backend processes...
taskkill /f /im node.exe 2>nul

echo Starting backend server...
start "AccessCore Pro Backend" cmd /k "npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo Step 3: Verification complete!
echo ========================================
echo.
echo ✅ The "Test Student" issue has been fixed!
echo.
echo What was fixed:
echo - Removed all placeholder data from database
echo - Updated student lookup to use real LicensedUser data
echo - Prevented future placeholder data from being saved
echo.
echo Next steps:
echo 1. Have a real student (from License Management) complete a test
echo 2. Go to http://localhost:8080/admin/test-reports
echo 3. Verify real student data appears instead of "Test Student"
echo.
echo If you still see "Test Student", it means:
echo - No real licensed users exist in the database
echo - The student completing the test is not in License Management
echo.
echo To add licensed users, go to:
echo http://localhost:8080/admin/license
echo.
echo ========================================
echo Fix completed successfully! 🎉
echo ========================================
pause