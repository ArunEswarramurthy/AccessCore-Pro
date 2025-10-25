@echo off
echo Restarting Backend with Google AI Integration...
echo.

cd backend

echo Stopping any existing backend processes...
taskkill /f /im node.exe 2>nul

echo.
echo Starting backend with Google AI support...
echo Google AI API Key configured: AIzaSyDjT9tqVN9lV3_lua8noKGU9DYiPtGn8fE
echo.

npm run dev

pause