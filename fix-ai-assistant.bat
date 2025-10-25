@echo off
echo Fixing AI Assistant for Compiler...

echo Creating user_codes table...
mysql -u root -p12345 test_platform < fix-ai-assistant.sql

echo Checking .env for required API keys...
cd backend
if not exist .env (
    echo Creating .env file...
    copy .env.example .env
)

echo.
echo AI Assistant fix complete!
echo.
echo Make sure you have either:
echo 1. GEMINI_API_KEY in your .env file for Gemini AI
echo 2. Or OPENAI_API_KEY for OpenRouter API
echo.
echo Restart the backend server: npm run dev
pause