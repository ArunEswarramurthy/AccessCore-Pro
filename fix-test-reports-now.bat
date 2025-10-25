@echo off
echo ========================================
echo Fixing Test Reports - Real Student Data
echo ========================================

echo.
echo 1. Restarting backend with fixed student lookup...
cd backend
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul
start "Backend Server" cmd /k "npm run dev"

echo.
echo 2. Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo 3. Restarting frontend...
cd ../frontend
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Test Reports Fix Applied!
echo ========================================
echo.
echo ✅ Fixed student data lookup in testResultsController
echo ✅ Proper LicensedUser → User fallback logic
echo ✅ Removed "Test Student" placeholder data
echo ✅ Real student names, emails, departments, SIN numbers
echo.
echo 🌐 Test the fixes:
echo 1. Go to http://localhost:8080/admin/test-reports
echo 2. View any test with completed students
echo 3. Should now show real student data instead of "Test Student"
echo 4. Download reports should contain actual student information
echo.
pause