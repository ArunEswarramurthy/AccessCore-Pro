require('dotenv').config({ path: './backend/.env' });
const { User, LicensedUser, StudentsResults, sequelize } = require('./backend/models');

async function testStudentDataLookup() {
  try {
    console.log('🔍 Testing student data lookup...');
    
    // Check if we have any users
    const users = await User.findAll({ limit: 5 });
    console.log(`Found ${users.length} users in User table`);
    
    // Check if we have any licensed users
    const licensedUsers = await LicensedUser.findAll({ limit: 5 });
    console.log(`Found ${licensedUsers.length} licensed users in LicensedUser table`);
    
    // Check if we have any test results
    const results = await StudentsResults.findAll({ limit: 5 });
    console.log(`Found ${results.length} test results in StudentsResults table`);
    
    // Show sample data
    if (users.length > 0) {
      console.log('\nSample User data:');
      users.forEach(user => {
        console.log(`- ID: ${user.id}, Email: ${user.email}, Name: ${user.name}`);
      });
    }
    
    if (licensedUsers.length > 0) {
      console.log('\nSample LicensedUser data:');
      licensedUsers.forEach(user => {
        console.log(`- ID: ${user.id}, Email: ${user.email}, Name: ${user.name}, SIN: ${user.sin_number}, Dept: ${user.department}`);
      });
    }
    
    if (results.length > 0) {
      console.log('\nSample StudentsResults data:');
      results.forEach(result => {
        console.log(`- Test: ${result.testName}, Student: ${result.studentName}, Email: ${result.userEmail}, SIN: ${result.sinNumber}, Dept: ${result.department}`);
      });
    }
    
    console.log('\n✅ Student data lookup test completed');
    
  } catch (error) {
    console.error('❌ Error testing student data:', error);
  } finally {
    process.exit(0);
  }
}

testStudentDataLookup();