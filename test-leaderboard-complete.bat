@echo off
echo 🧪 Testing Complete Leaderboard Functionality...
echo.

echo 📊 Step 1: Setting up licensed users...
call setup-licensed-users.bat

echo.
echo 🚀 Step 2: Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo ⏳ Waiting for server to start...
timeout /t 5 /nobreak > nul

echo.
echo 🌐 Step 3: Testing API endpoints...
curl -s http://localhost:5000/api/health
echo.
curl -s http://localhost:5000/api/leaderboard
echo.

echo.
echo 🎯 Step 4: Starting frontend...
cd ../frontend
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ✅ Complete setup finished!
echo.
echo 📋 Test the following:
echo    1. Login with any licensed user credentials
echo    2. Navigate to Student Leaderboard: http://localhost:8080/student/leaderboard
echo    3. Navigate to Admin Leaderboard: http://localhost:8080/admin/leaderboard
echo    4. Test department filtering
echo    5. Test refresh functionality
echo.
echo 🔑 Sample login credentials:
echo    Email: john.smith@example.com, SIM: SIN001
echo    Email: sarah.johnson@example.com, SIM: SIN002
echo    Email: mike.davis@example.com, SIM: SIN003
echo.
pause