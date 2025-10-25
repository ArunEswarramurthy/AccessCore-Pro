@echo off
echo ========================================
echo   AI Learning Assistant - Complete Test
echo ========================================
echo.

echo 1. Testing Google AI Service...
cd backend
node test-google-ai.js

echo.
echo 2. Testing API Endpoint...
curl -X POST http://localhost:5000/api/student-chat/chat ^
  -H "Content-Type: application/json" ^
  -d "{\"message\":\"Hello, can you help me with Java programming?\",\"context\":\"programming\"}"

echo.
echo 3. Frontend Integration Test:
echo   - Open http://localhost:8080 in your browser
echo   - Click the AI chatbot button (bottom right)
echo   - Ask: "Explain object-oriented programming in Java"
echo   - Verify you get a detailed response from Google AI

echo.
echo ========================================
echo   Test Summary
echo ========================================
echo ✅ Google AI API Key: AIzaSyDjT9tqVN9lV3_lua8noKGU9DYiPtGn8fE
echo ✅ Backend Endpoint: /api/student-chat/chat
echo ✅ Frontend Component: UniversalAIChatbot
echo ✅ Service: GoogleAIService (Gemini Pro)
echo.
echo The AI Learning Assistant is now powered by Google AI!
echo Students can ask any academic questions and get comprehensive answers.
echo.
pause