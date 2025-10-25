@echo off
echo Testing frontend routes...

echo.
echo Testing GET /api/frontend/questions
curl -X GET http://localhost:5000/api/frontend/questions

echo.
echo.
echo Testing POST /api/frontend/create-question (should show method details)
curl -X OPTIONS http://localhost:5000/api/frontend/create-question

echo.
echo.
echo If you see 404 errors, run restart-backend.bat first
pause