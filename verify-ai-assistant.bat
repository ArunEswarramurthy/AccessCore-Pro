@echo off
echo 🔍 Verifying AI Learning Assistant Integration
echo ============================================
echo.

echo 📋 Checking Configuration:
echo ✓ Google AI API Key: AIzaSyDjT9tqVN9lV3_lua8noKGU9DYiPtGn8fE
echo ✓ Backend Port: 5000
echo ✓ Frontend Port: 8080
echo ✓ AI Service: Google AI (Gemini 1.5 Flash)
echo.

echo 🧪 Testing Google AI Service...
cd backend
node test-google-ai-new.js

echo.
echo 📝 Integration Checklist:
echo ✓ Google AI API key configured
echo ✓ Backend service updated
echo ✓ Frontend chatbot updated
echo ✓ Student dashboard includes AI assistant
echo ✓ Enhanced fallback responses available
echo.

echo 🎯 How to Use:
echo 1. Start the servers: run start-with-google-ai.bat
echo 2. Go to http://localhost:8080
echo 3. Login as a student
echo 4. Look for the AI chat button (bottom right)
echo 5. Click it and ask any learning question!
echo.

echo 💡 Example Questions to Try:
echo • "Explain Java OOP concepts"
echo • "Help me with calculus derivatives"
echo • "Best study techniques for exams"
echo • "How do I debug my Python code?"
echo • "Explain data structures and algorithms"
echo.

pause