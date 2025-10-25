@echo off
echo Fixing course management issues...

echo.
echo 1. Fixing database enum to include 'coding' type...
cd backend
node ../fix-course-enum.js

echo.
echo 2. Testing course creation functionality...
node ../test-course-creation.js

echo.
echo 3. Restarting backend server...
echo Please restart your backend server to apply changes.

echo.
echo ✅ Course management fixes completed!
echo.
echo Next steps:
echo 1. Restart your backend server (npm run dev)
echo 2. Try creating a course with the Java + DSA template
echo 3. Check if modules and content appear correctly
echo.
pause