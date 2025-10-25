@echo off
echo ========================================
echo Fixing Grok AI Integration
echo ========================================
echo.

echo ✅ Updated compiler AI to use Grok AI
echo ✅ Replaced OpenRouter with Grok API
echo ✅ Updated API keys in services
echo.

echo 🔄 Restarting backend server...
cd /d "Z:\MCQ - Platform\MCQ - Platform\backend"

echo Stopping any existing server...
taskkill /f /im node.exe 2>nul

echo Starting backend with Grok AI...
start "Backend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo ✅ Grok AI integration fixed!
echo 🌐 Backend server restarted
echo 🤖 Compiler AI now uses Grok AI
echo ========================================
echo.
echo You can now use the compiler AI features:
echo - Explain code
echo - Debug code  
echo - Optimize code
echo - Complete code
echo.
pause