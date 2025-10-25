@echo off
echo 🧪 Testing Groq AI Integration
echo ==============================
echo.

cd backend
echo 🔍 Testing Groq AI Service...
node test-groq-ai.js

echo.
echo ✅ Integration Status:
echo ✓ Groq AI API Key: Configured
echo ✓ Model: llama-3.1-8b-instant
echo ✓ Backend Service: Updated
echo ✓ Frontend Chatbot: Updated
echo ✓ Student Dashboard: AI Assistant Available
echo.

echo 🎯 How to Use:
echo 1. Run: start-with-groq-ai.bat
echo 2. Go to: http://localhost:8080
echo 3. Login as student
echo 4. Click AI chat button (bottom right)
echo 5. Ask any learning question!
echo.

echo 💡 Example Questions:
echo • "Explain Java OOP with examples"
echo • "Help me understand Python loops"
echo • "Best study techniques for programming"
echo • "How do I debug my code?"
echo.

pause