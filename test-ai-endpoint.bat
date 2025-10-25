@echo off
echo 🧪 Testing AI Practice Endpoint...
echo.

echo 📡 Testing server health...
curl -X GET http://localhost:5000/api/health
echo.
echo.

echo 🤖 Testing AI Practice endpoint...
curl -X POST http://localhost:5000/api/ai-practice/generate ^
  -H "Content-Type: application/json" ^
  -d "{\"prompt\":\"JavaScript basics\",\"questionType\":\"mcq\",\"questionCount\":3}"

echo.
echo.
echo ✅ Test completed!
pause