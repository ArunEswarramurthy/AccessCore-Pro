@echo off
echo 🚀 Setting up Complete Course Management System...

cd backend

echo 📊 Creating course system tables...
node migrations/create-course-system.js

echo 🔧 Starting backend server...
start "Backend Server" cmd /k "npm run dev"

echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak > nul

cd ../frontend

echo 🎨 Starting frontend server...
start "Frontend Server" cmd /k "npm run dev"

echo ✅ Course Management System setup complete!
echo 📱 Frontend: http://localhost:8080
echo 🔧 Backend: http://localhost:5000
echo 📚 Admin Course Management: http://localhost:8080/admin/courses
echo 🎓 Student Courses: http://localhost:8080/student/courses

pause