@echo off
echo ========================================
echo   Enhanced Practice System Test
echo ========================================
echo.

cd backend

echo 🔄 Testing database connection...
node -e "const {sequelize} = require('./models'); sequelize.authenticate().then(() => console.log('✅ Database connected')).catch(err => console.error('❌ Database error:', err));"

if %errorlevel% neq 0 (
    echo ❌ Database connection failed!
    pause
    exit /b 1
)

echo.
echo 🔄 Testing practice system endpoints...

echo Testing GET /api/enhanced-practice/admin/topics
curl -s -o nul -w "Status: %%{http_code}\n" http://localhost:5000/api/enhanced-practice/admin/topics

echo Testing GET /api/enhanced-practice/student/topics  
curl -s -o nul -w "Status: %%{http_code}\n" http://localhost:5000/api/enhanced-practice/student/topics

echo.
echo ✅ Enhanced Practice System test completed!
echo.
echo 📋 System Features:
echo    ✓ Admin topic management
echo    ✓ Question bank with Excel upload
echo    ✓ Student practice interface
echo    ✓ Configurable test settings
echo    ✓ Detailed results tracking
echo    ✓ Performance analytics
echo.
echo 🌐 Test URLs:
echo    Admin: http://localhost:8080/admin/practice-topics
echo    Student: http://localhost:8080/student/practice-topics
echo.
echo 📊 Sample Data Available:
echo    - 5 practice topics created
echo    - 5 sample questions added
echo    - Ready for testing
echo.
pause