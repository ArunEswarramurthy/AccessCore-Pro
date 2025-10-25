@echo off
echo 🚀 Starting AccessCore Pro with Groq AI Integration
echo ==================================================
echo.

echo 🤖 AI Service: Groq AI (Llama 3.1 8B Instant)
echo 🔑 API Key: [CONFIGURED]
echo 🌐 Backend Port: 5000
echo 🎯 Frontend Port: 8080
echo.

echo 📍 Starting Backend Server...
cd backend
start "Backend Server" cmd /k "echo 🚀 Backend with Groq AI Starting... && npm run dev"

echo ⏳ Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo 📍 Starting Frontend Server...
cd ../frontend
start "Frontend Server" cmd /k "echo 🎨 Frontend Server Starting... && npm run dev"

echo.
echo ✅ Both servers are starting!
echo 🌐 Frontend: http://localhost:8080
echo 🔧 Backend: http://localhost:5000
echo 🤖 AI Assistant: Powered by Groq AI (Llama 3.1)
echo.
echo 💡 The AI Learning Assistant is now available in the student dashboard!
echo 📚 Students can ask questions about programming, math, science, and study tips.
echo ⚡ Fast responses powered by Groq's lightning-fast inference!
echo.
pause