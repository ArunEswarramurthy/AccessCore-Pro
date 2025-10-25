const { exec } = require('child_process');

console.log('🚀 Setting up AI...');

// Check if Ollama is installed
exec('ollama --version', (error) => {
  if (error) {
    console.log('❌ Ollama not found');
    console.log('📥 Please install manually:');
    console.log('1. Go to: https://ollama.ai/download');
    console.log('2. Download and install Ollama');
    console.log('3. Run: npm run setup-ai-model');
  } else {
    console.log('✅ Ollama found, installing model...');
    setupModel();
  }
});

function setupModel() {
  exec('ollama pull llama3.2:3b', (error, stdout, stderr) => {
    if (error) {
      console.log('❌ Model download failed:', error.message);
    } else {
      console.log('✅ AI model ready');
      startService();
    }
  });
}

function startService() {
  exec('ollama serve', () => {});
  console.log('🚀 AI service started');
  console.log('✅ Setup complete! AI ready for unlimited use.');
}