@echo off
echo ========================================
echo   Restarting Backend with Frontend Routes
echo ========================================
echo.

echo 🔄 Stopping any existing backend processes...
taskkill /f /im node.exe 2>nul

echo 🔄 Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo ✅ Backend server starting with frontend routes enabled!
echo.
echo 🌐 Server will be available at: http://localhost:5000
echo 📋 Frontend API endpoints:
echo    - POST /api/frontend/preview
echo    - POST /api/frontend/create-question
echo    - GET  /api/frontend/questions/:sectionId
echo.
echo 🧪 Test the API with: node test-frontend-api.js
echo.
pause