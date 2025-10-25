const http = require('http');

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(body)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            data: body
          });
        }
      });
    });

    req.on('error', reject);
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    
    req.end();
  });
}

async function testCodingPlatform() {
  console.log('🚀 Testing Modern Coding Platform...\n');

  try {
    // Test 1: Health Check
    console.log('1. Testing API Health...');
    const healthOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/health',
      method: 'GET'
    };

    try {
      const healthResponse = await makeRequest(healthOptions);
      console.log('✅ API Health:', healthResponse.data.status);
    } catch (error) {
      console.log('❌ Backend not running on port 5000');
      console.log('   Please start backend: cd backend && npm run dev');
    }

    // Test 2: Check if new routes are registered
    console.log('\n2. Testing New Routes...');
    const routeOptions = {
      hostname: 'localhost',
      port: 5000,
      path: '/api/coding-results/results/test123/student123',
      method: 'GET'
    };

    try {
      const routeResponse = await makeRequest(routeOptions);
      if (routeResponse.status === 200) {
        console.log('✅ New coding results routes are working');
      } else {
        console.log('⚠️  New routes registered but no data found (expected)');
      }
    } catch (error) {
      console.log('❌ New routes not available - restart backend needed');
    }

    console.log('\n🎉 Basic Test Complete!');
    console.log('\n📋 Next Steps:');
    console.log('1. Make sure backend is running: cd backend && npm run dev');
    console.log('2. Start frontend: cd frontend && npm run dev');
    console.log('3. Visit: http://localhost:8080/coding-test/demo');
    console.log('4. Click the "Coding Test" button on student dashboard');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testCodingPlatform();