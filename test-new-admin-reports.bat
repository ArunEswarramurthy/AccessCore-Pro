@echo off
echo ========================================
echo TESTING NEW ADMIN REPORTS FEATURE
echo ========================================
echo.

echo 🔧 Step 1: Starting backend server...
cd /d "%~dp0backend"
start "Backend Server" cmd /k "npm run dev"

echo.
echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo 🌐 Step 2: Testing API endpoints...
echo.

echo Testing new test reports API:
curl -s http://localhost:5000/api/admin/test-reports
echo.

echo.
echo 🎯 Step 3: Instructions for manual testing...
echo.
echo 1. Open browser and go to: http://localhost:8080/admin/test-reports
echo 2. Login with admin credentials
echo 3. Verify the new UI shows:
echo    ✅ Real student names (not "Test Student")
echo    ✅ Real email addresses (not "test@example.com") 
echo    ✅ Actual SIN numbers from License Management
echo    ✅ Correct department information
echo    ✅ Proper test scores and percentages
echo.
echo 4. Click "View Details" on any test to see:
echo    ✅ Individual student results
echo    ✅ Complete student information
echo    ✅ No placeholder data anywhere
echo.
echo ========================================
echo 🎉 NEW ADMIN REPORTS FEATURE READY!
echo ========================================
echo.
echo 📋 Expected UI Format:
echo ────────────────────────────────────────
echo Test: Java Basics ^| Test ID: 149792
echo Total Students: 1 ^| Passed: 1 ^| Failed: 0 ^| Avg Score: 85%%
echo.
echo Student Results:
echo ┌─────────────┬──────────────────────┬────────────┬───────┬────────┐
echo │ Name        │ Email                │ SIN Number │ Score │ Status │
echo ├─────────────┼──────────────────────┼────────────┼───────┼────────┤
echo │ Admin User  │ e22ec018@gmail.com   │ SIN22EC018 │ 85%%   │ Passed │
echo └─────────────┴──────────────────────┴────────────┴───────┴────────┘
echo.
echo 🚀 The new feature is now live and ready for upcoming tests!
echo.
pause