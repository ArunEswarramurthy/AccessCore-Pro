@echo off
echo 🔧 Restarting Backend with Database Fixes...

cd "Z:\MCQ - Platform\MCQ - Platform\backend"

echo 🛑 Stopping existing processes...
taskkill /F /IM node.exe 2>nul

echo ⏳ Waiting...
timeout 3 >nul

echo 🚀 Starting fixed backend...
node index.js

pause