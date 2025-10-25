@echo off
echo 🔧 Setting up Licensed Users for Leaderboard...
echo.

cd backend
node scripts/setup/create-licensed-users.js

echo.
echo ✅ Licensed users setup complete!
echo 📊 You can now test the leaderboard at:
echo    - Student: http://localhost:8080/student/leaderboard
echo    - Admin: http://localhost:8080/admin/leaderboard
echo.
echo 🔑 Test login credentials created (check console output above)
pause