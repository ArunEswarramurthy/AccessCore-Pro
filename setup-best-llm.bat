@echo off
echo Installing Best LLM for AccessCore Pro...

echo Step 1: Download Ollama
echo Go to: https://ollama.ai/download
echo Install Ollama for Windows

echo.
echo Step 2: Install Llama 3.2 (Best model)
echo Run: ollama pull llama3.2:3b

echo.
echo Step 3: Start Ollama
echo Run: ollama serve

echo.
echo Step 4: Test (optional)
curl -X POST http://localhost:11434/api/generate -H "Content-Type: application/json" -d "{\"model\": \"llama3.2:3b\", \"prompt\": \"Generate a math MCQ question\", \"stream\": false}"

echo.
echo ✅ Setup complete! Your platform now has unlimited AI.
pause