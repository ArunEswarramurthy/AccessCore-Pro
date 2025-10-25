const axios = require('axios');

async function testFrontendAPI() {
  console.log('🧪 Testing Frontend API endpoints...\n');

  try {
    // Test 1: Check if backend is running
    console.log('1. Testing backend connection...');
    const healthResponse = await axios.get('http://localhost:5000/api/health');
    console.log('✅ Backend is running:', healthResponse.data.status);

    // Test 1.5: Test debug route
    console.log('\n1.5. Testing frontend debug route...');
    try {
      const debugResponse = await axios.get('http://localhost:5000/api/frontend/test');
      console.log('✅ Frontend routes registered:', debugResponse.data.message);
    } catch (error) {
      console.log('❌ Frontend routes not accessible:', error.response?.status || error.message);
      return;
    }

    // Test 2: Test preview endpoint (no auth required)
    console.log('\n2. Testing preview endpoint...');
    try {
      const previewResponse = await axios.post('http://localhost:5000/api/frontend/preview', {
        htmlCode: '<h1>Test</h1>',
        cssCode: 'h1 { color: blue; }',
        jsCode: 'console.log("test");'
      });
      
      if (previewResponse.data.success) {
        console.log('✅ Preview endpoint working');
        console.log('   Preview HTML length:', previewResponse.data.previewHtml.length);
      } else {
        console.log('❌ Preview endpoint failed:', previewResponse.data);
      }
    } catch (error) {
      console.log('❌ Preview endpoint error:', error.response?.status, error.response?.data?.message);
    }

    // Test 3: Test create question endpoint (requires auth)
    console.log('\n3. Testing create question endpoint...');
    try {
      const createResponse = await axios.post('http://localhost:5000/api/frontend/create-question', {
        sectionId: 1,
        problemStatement: 'Test question',
        requirements: 'Test requirements',
        starterHtml: '<html></html>',
        starterCss: 'body {}',
        starterJs: '// test',
        marks: 10
      }, {
        headers: { Authorization: 'Bearer test-token' }
      });
      
      console.log('✅ Create question endpoint accessible');
    } catch (error) {
      if (error.response?.status === 401) {
        console.log('✅ Create question endpoint requires auth (expected)');
      } else {
        console.log('❌ Create question endpoint error:', error.response?.status, error.response?.data?.message);
      }
    }

    console.log('\n🎉 API endpoints are accessible!');

  } catch (error) {
    console.error('\n❌ API test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('💡 Make sure the backend server is running: cd backend && npm run dev');
    }
  }
}

testFrontendAPI();