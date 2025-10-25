@echo off
echo Testing Ollama installation...

curl -X POST http://localhost:11434/api/generate ^
  -H "Content-Type: application/json" ^
  -d "{\"model\": \"llama3.2:3b\", \"prompt\": \"Generate a simple math question\", \"stream\": false}"

echo.
echo If you see JSON response above, Ollama is working!
pause