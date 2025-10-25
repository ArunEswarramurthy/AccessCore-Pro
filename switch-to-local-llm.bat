@echo off
echo 🔄 Switching AI Assistant to Local LLM
echo ===================================
echo.

cd "MCQ - Platform\backend\controllers"

echo 📋 Backing up current online API controller...
copy studentChatController.js studentChatController-online.js

echo 🔄 Switching to local LLM controller...
copy studentChatController-local.js studentChatController.js

echo.
echo ✅ Switched to Local LLM!
echo.
echo 💡 Requirements for Local LLM:
echo    1. Install Ollama: https://ollama.ai/
echo    2. Pull a model: ollama pull llama2
echo    3. Start Ollama service: ollama serve
echo    4. Restart your backend server
echo.
echo 🔧 To switch back to Online API:
echo    Run: switch-to-online-api.bat
echo.
pause