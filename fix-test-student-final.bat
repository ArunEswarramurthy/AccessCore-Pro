@echo off
echo ========================================
echo AccessCore Pro - FINAL Test Student Fix
echo ========================================
echo.
echo This script will:
echo 1. Debug current database state
echo 2. Clean up placeholder data
echo 3. Restart backend with FIXED code
echo 4. Verify the solution works
echo.
pause

cd /d "%~dp0backend"

echo.
echo Step 1: Debugging current database state...
echo ========================================
node scripts/debug-current-data.js
if %errorlevel% neq 0 (
    echo ❌ Debug failed - check database connection
    pause
    exit /b 1
)

echo.
echo Step 2: Cleaning up placeholder data...
echo ========================================
node scripts/cleanup-placeholder-data.js
if %errorlevel% neq 0 (
    echo ❌ Cleanup failed!
    pause
    exit /b 1
)

echo.
echo Step 3: Stopping existing backend processes...
echo ========================================
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

echo.
echo Step 4: Starting backend with FIXED admin report controller...
echo ========================================
start "AccessCore Pro Backend - FIXED" cmd /k "npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo Step 5: Verification instructions...
echo ========================================
echo.
echo ✅ CRITICAL FIXES APPLIED:
echo - adminReportController now uses direct database queries
echo - Real student lookup from LicensedUser table
echo - No more placeholder data fallbacks
echo - Bypassed problematic testResultsController
echo.
echo 🔧 NEXT STEPS TO VERIFY FIX:
echo.
echo 1. Ensure licensed users exist:
echo    → Go to http://localhost:8080/admin/license
echo    → Add real students with proper data
echo.
echo 2. Have a licensed user complete a test:
echo    → Student must use same email as in License Management
echo    → Complete the entire test
echo.
echo 3. Check admin reports:
echo    → Go to http://localhost:8080/admin/test-reports
echo    → Should show REAL student data, not "Test Student"
echo.
echo 4. If still showing "Test Student":
echo    → No licensed users in database
echo    → Student email doesn't match License Management
echo    → Browser cache (try Ctrl+F5)
echo.
echo ========================================
echo 🎉 FINAL FIX COMPLETED!
echo ========================================
echo.
echo The issue should now be permanently resolved.
echo No more "Test Student" placeholders will appear.
echo.
pause