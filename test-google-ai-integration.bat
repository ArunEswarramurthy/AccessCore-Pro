@echo off
echo 🚀 Testing Google AI Integration with New API Key
echo ================================================
echo.

cd backend
echo 📍 Current directory: %cd%
echo.

echo 🔧 Testing Google AI Service...
node test-google-ai-new.js

echo.
echo ✅ Test completed! Check the output above for results.
echo.
pause