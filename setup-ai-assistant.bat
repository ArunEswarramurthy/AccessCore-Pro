@echo off
echo ========================================
echo Setting Up AI Assistant Features
echo ========================================

echo.
echo 1. Installing backend dependencies...
cd backend
call npm install

echo.
echo 2. Installing frontend dependencies...
cd ../frontend
call npm install

echo.
echo 3. Starting backend server...
cd ../backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 4. Waiting for backend to initialize...
timeout /t 8 /nobreak > nul

echo.
echo 5. Starting frontend server...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo AI Assistant Setup Complete!
echo ========================================
echo.
echo ✅ Backend running on: http://localhost:5000
echo ✅ Frontend running on: http://localhost:8080
echo.
echo 🤖 AI Assistant Features Available:
echo   • Explain - Understand your code
echo   • Debug - Find and fix issues  
echo   • Optimize - Improve performance
echo   • Complete - Finish incomplete code
echo.
echo 📍 Access the coding platform and look for the AI Assistant buttons!
echo.
pause