@echo off
echo 🚀 Testing Complete Course Management System...

cd backend

echo 📊 Running comprehensive course system tests...
node ../test-course-system-complete.js

echo.
echo ✅ Course Management System Test Complete!
echo.
echo 📱 Access the system:
echo 🔧 Admin Course Management: http://localhost:8080/admin/courses
echo 🎓 Student Courses: http://localhost:8080/student/courses
echo 📊 Backend API: http://localhost:5000/api/health

pause