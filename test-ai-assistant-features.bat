@echo off
echo ========================================
echo Testing AI Assistant Features
echo ========================================

echo.
echo 1. Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"

echo.
echo 2. Waiting for server to start...
timeout /t 5 /nobreak > nul

echo.
echo 3. Testing AI Assistant endpoints...

echo.
echo Testing Explain endpoint...
curl -X POST http://localhost:5000/api/ai-assistant/explain ^
  -H "Content-Type: application/json" ^
  -d "{\"code\":\"function add(a, b) { return a + b; }\",\"language\":\"javascript\"}"

echo.
echo.
echo Testing Debug endpoint...
curl -X POST http://localhost:5000/api/ai-assistant/debug ^
  -H "Content-Type: application/json" ^
  -d "{\"code\":\"function divide(a, b) { return a / b; }\",\"language\":\"javascript\"}"

echo.
echo.
echo Testing Optimize endpoint...
curl -X POST http://localhost:5000/api/ai-assistant/optimize ^
  -H "Content-Type: application/json" ^
  -d "{\"code\":\"for(let i=0; i<arr.length; i++) { console.log(arr[i]); }\",\"language\":\"javascript\"}"

echo.
echo.
echo Testing Complete endpoint...
curl -X POST http://localhost:5000/api/ai-assistant/complete ^
  -H "Content-Type: application/json" ^
  -d "{\"code\":\"function fibonacci(n) {\",\"language\":\"javascript\"}"

echo.
echo.
echo ========================================
echo AI Assistant Features Test Complete!
echo ========================================
echo.
echo The AI Assistant features are now available:
echo - Explain: Explains your code in detail
echo - Debug: Finds and fixes bugs in your code  
echo - Optimize: Improves code performance
echo - Complete: Completes incomplete code
echo.
echo Access them in the coding platform interface!
echo.
pause