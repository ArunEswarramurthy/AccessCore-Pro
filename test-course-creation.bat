@echo off
echo Testing Course Creation...

curl -X POST http://localhost:5000/api/admin/courses ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer dummy-token" ^
  -d "{\"title\":\"Test Course\",\"description\":\"A test course\",\"category\":\"Programming\",\"difficulty\":\"Beginner\",\"language\":\"English\",\"estimatedDuration\":120}"

echo.
echo.
echo Testing Course Retrieval...
curl -X GET http://localhost:5000/api/admin/courses ^
  -H "Authorization: Bearer dummy-token"

pause