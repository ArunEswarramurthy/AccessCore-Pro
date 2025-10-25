@echo off
echo Testing Frontend Code Assistant Feature...
echo.

echo 1. Checking if files exist...
if exist "frontend\src\pages\FrontendCodeAssistant.tsx" (
    echo ✅ FrontendCodeAssistant.tsx exists
) else (
    echo ❌ FrontendCodeAssistant.tsx missing
    goto :error
)

if exist "frontend\src\components\CodeAnalyzer.tsx" (
    echo ✅ CodeAnalyzer.tsx exists
) else (
    echo ❌ CodeAnalyzer.tsx missing
    goto :error
)

echo.
echo 2. Checking App.tsx for route...
findstr /C:"FrontendCodeAssistant" "frontend\src\App.tsx" >nul
if %errorlevel%==0 (
    echo ✅ Route added to App.tsx
) else (
    echo ❌ Route missing in App.tsx
    goto :error
)

echo.
echo 3. Checking StudentLayout for navigation...
findstr /C:"frontend-code-assistant" "frontend\src\components\StudentLayout.tsx" >nul
if %errorlevel%==0 (
    echo ✅ Navigation added to StudentLayout
) else (
    echo ❌ Navigation missing in StudentLayout
    goto :error
)

echo.
echo 4. Testing component structure...
cd frontend
npm run build >nul 2>&1
if %errorlevel%==0 (
    echo ✅ Frontend builds successfully
) else (
    echo ❌ Build failed - check for syntax errors
    goto :error
)

echo.
echo ✅ All tests passed!
echo.
echo To use the Frontend Code Assistant:
echo 1. Start frontend: cd frontend && npm run dev
echo 2. Navigate to: http://localhost:8080/student/frontend-code-assistant
echo 3. Or use the "Frontend AI Assistant" link in student navigation
echo.
echo Features available:
echo - Explain Code: Analyzes and explains React/JS code
echo - Debug Issues: Finds common problems and suggests fixes
echo - Optimize Code: Suggests performance improvements
echo - Complete Code: Helps complete incomplete code
echo - Real-time Analysis: Live code analysis as you type
echo - Language Support: JSX, TSX, JS, TS
echo - Copy/Download Results: Export analysis results
echo.
goto :end

:error
echo.
echo ❌ Test failed! Please check the issues above.
echo.

:end
pause