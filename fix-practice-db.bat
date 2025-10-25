@echo off
echo 🔧 Fixing Practice Database Columns...

cd "Z:\MCQ - Platform\MCQ - Platform\backend"

echo 📊 Adding missing columns to database...
mysql -u root -p12345 test_platform1 < ../fix-practice-columns.sql

echo ✅ Database columns fixed!
echo 🔄 Restarting backend server...

taskkill /F /IM node.exe 2>nul
timeout 2 >nul
node index.js

pause