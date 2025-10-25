@echo off
echo 🔧 Final Database Fix...

cd backend

echo 📊 Recreating database schema...
node ../fix-course-database-schema.js

echo 🔄 Restarting backend...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak > nul

start "Backend Server" cmd /k "npm run dev"

echo ✅ Database Fixed!
echo 📱 Test at: http://localhost:8080/admin/courses

pause