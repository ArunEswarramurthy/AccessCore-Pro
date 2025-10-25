const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing Frontend Issues');
console.log('=========================');

// Fix React Router warnings in App.tsx
const appTsxPath = path.join(__dirname, 'frontend', 'src', 'App.tsx');

try {
  let appContent = fs.readFileSync(appTsxPath, 'utf8');
  
  // Add future flags to BrowserRouter
  const routerFix = `
// Add future flags to prevent warnings
const routerFutureFlags = {
  v7_startTransition: true,
  v7_relativeSplatPath: true
};`;

  // Find BrowserRouter and add future flags
  if (appContent.includes('<BrowserRouter>')) {
    appContent = appContent.replace(
      '<BrowserRouter>',
      `<BrowserRouter future={routerFutureFlags}>`
    );
    
    // Add the future flags definition at the top of the component
    appContent = appContent.replace(
      'function App() {',
      `${routerFix}

function App() {`
    );
    
    fs.writeFileSync(appTsxPath, appContent);
    console.log('✅ Fixed React Router warnings in App.tsx');
  }
} catch (error) {
  console.log('⚠️ Could not fix App.tsx:', error.message);
}

// Create a quick backend health check
const healthCheckScript = `
const axios = require('axios');

async function checkBackend() {
  try {
    const response = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Backend is running:', response.data);
    
    // Test passcode endpoints
    const passcodeRes = await axios.get('http://localhost:5000/api/passcode/current');
    console.log('✅ Passcode endpoint working:', passcodeRes.data);
    
  } catch (error) {
    console.error('❌ Backend check failed:', error.message);
    console.log('💡 Make sure backend is running: cd backend && npm run dev');
  }
}

checkBackend();
`;

fs.writeFileSync(path.join(__dirname, 'check-backend.js'), healthCheckScript);
console.log('✅ Created backend health check script');

console.log('\n📋 Next Steps:');
console.log('1. Run: node check-backend.js (to verify backend is running)');
console.log('2. Run: node test-passcode-endpoints.js (to test passcode APIs)');
console.log('3. Restart frontend: cd frontend && npm run dev');
console.log('4. Check if 404 errors are resolved');

console.log('\n🔧 If backend is not running:');
console.log('cd backend && npm run dev');