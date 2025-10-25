@echo off
echo Testing API endpoints...

echo.
echo 1. Testing Excel download endpoint...
curl -I "http://localhost:5000/api/test-results/download-excel"

echo.
echo 2. Testing admin student report endpoint...
curl -I "http://localhost:5000/api/admin/student-report/test123/student123"

echo.
echo 3. Testing admin test PDF endpoint...
curl -I "http://localhost:5000/api/admin/test/test123/pdf"

echo.
echo 4. Testing test results endpoint...
curl -s "http://localhost:5000/api/test-results" | findstr "success"

echo.
echo Done. Check the HTTP status codes above.
pause