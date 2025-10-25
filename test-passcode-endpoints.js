const axios = require('axios');

async function testPasscodeEndpoints() {
  const baseURL = 'http://localhost:5000/api/passcode';
  
  console.log('🧪 Testing Passcode Endpoints');
  console.log('==============================');
  
  try {
    // Test current student passcode
    console.log('1. Testing GET /current...');
    const currentRes = await axios.get(`${baseURL}/current`);
    console.log('✅ Current passcode:', currentRes.data);
    
    // Test supervisor passcode
    console.log('\n2. Testing GET /supervisor...');
    const supervisorRes = await axios.get(`${baseURL}/supervisor`);
    console.log('✅ Supervisor passcode:', supervisorRes.data);
    
    // Test generate new student passcode
    console.log('\n3. Testing POST /generate...');
    const generateRes = await axios.post(`${baseURL}/generate`);
    console.log('✅ Generated passcode:', generateRes.data);
    
    // Test generate new supervisor passcode
    console.log('\n4. Testing POST /supervisor/generate...');
    const generateSupervisorRes = await axios.post(`${baseURL}/supervisor/generate`);
    console.log('✅ Generated supervisor passcode:', generateSupervisorRes.data);
    
    console.log('\n🎉 All endpoints working correctly!');
    
  } catch (error) {
    console.error('❌ Error testing endpoints:', error.response?.data || error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Backend server is not running. Start it with:');
      console.log('cd backend && npm run dev');
    }
  }
}

testPasscodeEndpoints();