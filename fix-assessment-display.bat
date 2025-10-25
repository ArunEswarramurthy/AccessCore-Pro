@echo off
echo ========================================
echo Fixing Assessment Display Issue
echo ========================================

echo.
echo 1. Restarting frontend with updated assessment logic...
cd frontend
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Assessment Display Fix Applied!
echo ========================================
echo.
echo ✅ Updated test filtering logic
echo ✅ Fixed test status handling  
echo ✅ Made saved tests available
echo.
echo 🌐 Test the fixes:
echo 1. Go to http://localhost:8080/student/assessment
echo 2. All created tests should now be visible
echo 3. Tests with "saved" status should show as "Available"
echo 4. You should be able to start tests even without questions
echo.
pause