@echo off
echo ========================================
echo Fixing AI Practice Test Cases Display
echo ========================================

echo.
echo 1. Stopping existing servers...
taskkill /f /im node.exe 2>nul

echo.
echo 2. Starting backend with fixed controller...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 3. Waiting for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo 4. Starting frontend with fixed components...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo Test Cases Fix Applied!
echo ========================================
echo.
echo ✅ Fixed AI practice controller
echo ✅ Fixed test case generation
echo ✅ Fixed fallback test cases
echo ✅ Fixed component transformation
echo.
echo 🌐 Test the fixes:
echo 1. Go to http://localhost:8080/ai-practice
echo 2. Generate a coding test
echo 3. Check Test Cases tab - should show proper examples
echo.
pause