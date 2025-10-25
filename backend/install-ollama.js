const https = require('https');
const fs = require('fs');
const { exec } = require('child_process');
const path = require('path');

async function downloadOllama() {
  console.log('🚀 Downloading Ollama...');
  
  const url = 'https://ollama.ai/download/OllamaSetup.exe';
  const filePath = path.join(__dirname, 'OllamaSetup.exe');
  
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(filePath);
    
    https.get(url, (response) => {
      response.pipe(file);
      
      file.on('finish', () => {
        file.close();
        console.log('✅ Download complete');
        resolve(filePath);
      });
    }).on('error', (err) => {
      fs.unlink(filePath, () => {});
      reject(err);
    });
  });
}

async function installOllama(filePath) {
  console.log('📦 Installing Ollama...');
  
  return new Promise((resolve, reject) => {
    exec(`"${filePath}" /S`, (error) => {
      if (error) {
        reject(error);
      } else {
        console.log('✅ Installation complete');
        fs.unlink(filePath, () => {});
        resolve();
      }
    });
  });
}

async function downloadModel() {
  console.log('🧠 Downloading AI model...');
  
  return new Promise((resolve, reject) => {
    exec('ollama pull llama3.2:3b', (error, stdout, stderr) => {
      if (error) {
        reject(error);
      } else {
        console.log('✅ Model downloaded');
        resolve();
      }
    });
  });
}

async function startOllama() {
  console.log('🚀 Starting Ollama service...');
  
  exec('ollama serve', (error) => {
    if (error) {
      console.log('Service will start in background');
    }
  });
  
  console.log('✅ Ollama service started');
}

async function main() {
  try {
    const filePath = await downloadOllama();
    await installOllama(filePath);
    
    // Wait for installation
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    await downloadModel();
    await startOllama();
    
    console.log('🎉 Setup complete! AI ready for unlimited use.');
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

main();