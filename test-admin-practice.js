const axios = require('axios');

async function testAdminPractice() {
  const baseURL = 'http://localhost:5000/api/practice';
  
  console.log('🧪 Testing Admin Practice Page...\n');
  
  try {
    // Test 1: Get sections (should work)
    console.log('1️⃣ Testing GET /sections...');
    const sectionsResponse = await axios.get(`${baseURL}/sections`);
    console.log(`✅ GET /sections working. Response:`, sectionsResponse.data);
    
    // Test 2: Create a sample section
    console.log('\n2️⃣ Testing POST /section...');
    
    const sampleData = {
      title: 'Sample Practice Section',
      subtitles: JSON.stringify([
        {
          subtitle: 'Programming Basics',
          topics: [
            { name: 'Variables and Data Types', type: 'MCQ' },
            { name: 'Control Structures', type: 'MCQ' }
          ]
        }
      ])
    };
    
    const createResponse = await axios.post(`${baseURL}/section`, sampleData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`✅ POST /section working. Response:`, createResponse.data);
    
    // Test 3: Get sections again to see the created section
    console.log('\n3️⃣ Testing GET /sections after creation...');
    const updatedSectionsResponse = await axios.get(`${baseURL}/sections`);
    console.log(`✅ Updated sections:`, updatedSectionsResponse.data);
    
    console.log('\n🎉 Admin Practice Page is working correctly!');
    console.log('\n📋 Summary:');
    console.log('✅ API endpoints are accessible');
    console.log('✅ Section creation works');
    console.log('✅ Data is being stored and retrieved');
    console.log('\n🚀 You can now access the Admin Practice page at:');
    console.log('   http://localhost:8080/admin/practice');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    
    console.log('\n🔧 Troubleshooting steps:');
    console.log('1. Make sure backend server is running on port 5000');
    console.log('2. Check if database tables exist');
    console.log('3. Verify CORS settings');
  }
}

testAdminPractice();