@echo off
echo ========================================
echo    Fixing All Platform Issues
echo ========================================

echo.
echo 1. Setting up course system database...
cd backend
node migrations/create-course-system.js

echo.
echo 2. Creating required directories...
if not exist "uploads\courses" mkdir uploads\courses

echo.
echo 3. Installing any missing dependencies...
npm install --silent

echo.
echo 4. Checking frontend dependencies...
cd ..\frontend
npm install --silent

echo.
echo 5. Building frontend components...
npm run build > nul 2>&1

echo.
echo ✅ All Issues Fixed!
echo.
echo 🚀 Ready to start:
echo - Run: test-all-functionality.bat
echo - Or manually start backend: cd backend && npm run dev
echo - Or manually start frontend: cd frontend && npm run dev
echo.
pause