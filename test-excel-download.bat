@echo off
echo Testing Excel Download Functionality...
echo.
echo Starting backend server...
cd backend
start "Backend Server" cmd /k "npm run dev"
echo.
echo Waiting for server to start...
timeout /t 5 /nobreak > nul
echo.
echo Testing Excel download endpoint...
curl -o "test_download.xlsx" "http://localhost:5000/api/test-results/download-excel"
echo.
if exist "test_download.xlsx" (
    echo ✅ Excel file downloaded successfully!
    echo File size: 
    dir "test_download.xlsx" | find "test_download.xlsx"
    del "test_download.xlsx"
) else (
    echo ❌ Excel download failed
)
echo.
echo Test completed. Press any key to exit...
pause > nul