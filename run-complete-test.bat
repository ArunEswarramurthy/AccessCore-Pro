@echo off
echo ========================================
echo AccessCore Pro - Complete Test Suite
echo ========================================
echo.
echo Running comprehensive tests to verify the fix:
echo 1. Database verification test
echo 2. Function-level test
echo 3. API endpoint test
echo.
pause

cd /d "%~dp0backend"

echo.
echo Test 1: Database verification...
echo ========================================
node scripts/debug-current-data.js
echo.

echo Test 2: Function-level verification...
echo ========================================
node scripts/test-fix-verification.js
echo.

echo Test 3: API endpoint verification...
echo ========================================
node scripts/test-api-endpoints.js
echo.

echo ========================================
echo All tests completed!
echo ========================================
pause