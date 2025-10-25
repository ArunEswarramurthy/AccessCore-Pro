@echo off
echo ========================================
echo   Enhanced Course Management - Quick Start
echo ========================================
echo.

echo Starting enhanced course management system...
echo.

echo [1/2] Starting Backend Server...
start "Course Management Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak > nul

echo [2/2] Starting Frontend Server...
start "Course Management Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 2 /nobreak > nul

echo.
echo ========================================
echo   Servers Started Successfully!
echo ========================================
echo.
echo 🚀 Enhanced Course Management System is now running!
echo.
echo 📚 Admin Features:
echo   - Enhanced course creation and management
echo   - Advanced content type support
echo   - Real-time analytics and statistics
echo   - Drag-and-drop content organization
echo   - Course duplication and templates
echo   - Advanced filtering and search
echo.
echo 🎓 Student Features:
echo   - Improved learning dashboard
echo   - Enhanced content viewing experience
echo   - Progress tracking and achievements
echo   - Interactive content types
echo   - Course recommendations
echo   - Social learning features
echo.
echo 🌐 Access URLs:
echo   Frontend: http://localhost:8080
echo   Backend:  http://localhost:5000
echo.
echo 📖 Documentation:
echo   - Admin Guide: /admin/courses
echo   - Student Guide: /student/courses
echo   - API Docs: /api/docs
echo.
echo Press any key to open the application in your browser...
pause > nul

start http://localhost:8080

echo.
echo Happy Learning! 🎉