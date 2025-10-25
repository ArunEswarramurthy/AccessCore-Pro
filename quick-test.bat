@echo off
echo ========================================
echo QUICK MCQ PLATFORM TEST
echo ========================================

echo Starting servers...
cd backend && start "Backend" cmd /k "npm run dev"
cd ..\frontend && start "Frontend" cmd /k "npm run dev"

echo Waiting 8 seconds for startup...
timeout /t 8 /nobreak > nul

echo.
echo Testing key endpoints...
curl -s "http://localhost:5000/api/health" | findstr "working" && echo ✅ Backend OK || echo ❌ Backend Failed
curl -s "http://localhost:5000/api/test-results" | findstr "success" && echo ✅ Test Results OK || echo ❌ Test Results Failed

echo.
echo Opening main pages...
start "" "http://localhost:8080/admin/test-reports"
start "" "http://localhost:8080/coding-results-demo"

echo.
echo ✅ Quick test complete!
echo Check the opened browser tabs.
pause