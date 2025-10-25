const { spawn } = require('child_process');

console.log('🚀 Testing server startup...');

const server = spawn('npm', ['run', 'dev'], {
  cwd: './backend',
  stdio: 'pipe'
});

let serverStarted = false;

server.stdout.on('data', (data) => {
  const output = data.toString();
  console.log(output);
  
  if (output.includes('Server running on port') || output.includes('listening on')) {
    console.log('✅ Server started successfully!');
    serverStarted = true;
    server.kill();
    process.exit(0);
  }
});

server.stderr.on('data', (data) => {
  console.error('Error:', data.toString());
});

setTimeout(() => {
  if (!serverStarted) {
    console.log('⏰ Server test timeout - killing process');
    server.kill();
    process.exit(1);
  }
}, 10000);