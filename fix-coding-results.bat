@echo off
echo 🔧 Fixing Coding Test Results Display...
echo.

cd backend

echo 📊 Running coding results fix...
node fix-coding-results.js

echo.
echo ✅ Coding results fix completed!
echo 🔄 Please restart your backend server to see the changes.
echo.
pause