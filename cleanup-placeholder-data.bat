@echo off
echo ========================================
echo AccessCore Pro - Placeholder Data Cleanup
echo ========================================
echo.
echo This script will remove all "Test Student" and placeholder data
echo from the database to fix the admin test reports issue.
echo.
echo WARNING: This will permanently delete placeholder records!
echo.
pause

cd /d "%~dp0backend"

echo.
echo Running placeholder data cleanup...
node scripts/cleanup-placeholder-data.js

echo.
echo Cleanup completed!
echo.
echo Next steps:
echo 1. Restart the backend server
echo 2. Have a real student complete a test
echo 3. Check admin test reports to verify real data appears
echo.
pause