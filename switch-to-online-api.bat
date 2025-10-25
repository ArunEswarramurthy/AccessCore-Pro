@echo off
echo 🌐 Switching AI Assistant to Online API
echo ====================================
echo.

cd "MCQ - Platform\backend\controllers"

echo 🔄 Switching to online API controller...
copy studentChatController-online.js studentChatController.js

echo.
echo ✅ Switched to Online API!
echo.
echo 💡 Current Online API Setup:
echo    • Service: OpenRouter.ai
echo    • Model: GPT-4o-mini
echo    • Requires internet connection
echo    • Higher quality responses
echo.
echo 🔧 To switch back to Local LLM:
echo    Run: switch-to-local-llm.bat
echo.
pause