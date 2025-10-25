@echo off
echo ========================================
echo    MCQ Platform - New Database Setup
echo ========================================
echo.

echo Creating new database...
node create-new-database.js

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Database creation failed!
    echo Please check your MySQL connection and credentials.
    pause
    exit /b 1
)

echo.
echo ========================================
echo    Initializing Backend Database
echo ========================================
echo.

cd backend
echo Installing backend dependencies...
call npm install

echo.
echo Initializing database tables...
call npm run init-db

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Database initialization failed!
    pause
    exit /b 1
)

echo.
echo ========================================
echo    Setup Complete!
echo ========================================
echo.
echo ✅ New database created and initialized
echo ✅ Backend dependencies installed
echo ✅ Database tables created
echo.
echo Next steps:
echo 1. Start backend: npm run dev (in backend folder)
echo 2. Start frontend: npm run dev (in frontend folder)
echo.
echo Database name: mcq_platform_new
echo Backend URL: http://localhost:5000
echo Frontend URL: http://localhost:8080
echo.
pause