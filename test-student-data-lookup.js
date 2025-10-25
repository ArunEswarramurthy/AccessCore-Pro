const { TestSession, User, LicensedUser, StudentsResults, sequelize } = require('./backend/models');
const { Op } = require('sequelize');

async function testStudentDataLookup() {
  try {
    console.log('🔍 Testing student data lookup...');
    
    // Test 1: Check if we have any test sessions
    const sessions = await TestSession.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']]
    });
    
    console.log(`📊 Found ${sessions.length} test sessions`);
    
    if (sessions.length > 0) {
      const session = sessions[0];
      console.log(`\n🎯 Testing with session ID: ${session.id}, Student ID: ${session.studentId}`);
      
      // Test 2: Try to find User record
      let user = null;
      const numericId = parseInt(session.studentId);
      if (!isNaN(numericId)) {
        user = await User.findByPk(numericId);
        console.log(`👤 User lookup result:`, user ? {
          id: user.id,
          name: user.name,
          email: user.email
        } : 'Not found');
      }
      
      // Test 3: Try to find LicensedUser record
      let licensedUser = null;
      if (user && user.email) {
        licensedUser = await LicensedUser.findOne({
          where: { email: user.email }
        });
        console.log(`🏢 LicensedUser lookup by email result:`, licensedUser ? {
          name: licensedUser.name,
          email: licensedUser.email,
          department: licensedUser.department,
          sin_number: licensedUser.sin_number
        } : 'Not found');
      }
      
      // Test 4: Direct LicensedUser lookup
      if (!licensedUser) {
        licensedUser = await LicensedUser.findByPk(session.studentId);
        console.log(`🏢 Direct LicensedUser lookup result:`, licensedUser ? {
          name: licensedUser.name,
          email: licensedUser.email,
          department: licensedUser.department,
          sin_number: licensedUser.sin_number
        } : 'Not found');
      }
      
      // Test 5: Check StudentsResults table
      const studentsResults = await StudentsResults.findAll({
        where: { testId: session.testId },
        limit: 3
      });
      
      console.log(`\n📋 StudentsResults for test ${session.testId}:`);
      studentsResults.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.studentName} (${result.userEmail}) - ${result.totalScore}/${result.maxScore}`);
      });
    }
    
    // Test 6: Check all LicensedUsers
    const allLicensedUsers = await LicensedUser.findAll({
      limit: 5,
      attributes: ['id', 'name', 'email', 'department', 'sin_number']
    });
    
    console.log(`\n👥 Sample LicensedUsers (${allLicensedUsers.length} total):`);
    allLicensedUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name} (${user.email}) - Dept: ${user.department}, SIN: ${user.sin_number}`);
    });
    
    // Test 7: Check all Users
    const allUsers = await User.findAll({
      limit: 5,
      attributes: ['id', 'name', 'email']
    });
    
    console.log(`\n👤 Sample Users (${allUsers.length} total):`);
    allUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ID: ${user.id}, Name: ${user.name}, Email: ${user.email}`);
    });
    
    console.log('\n✅ Student data lookup test completed');
    
  } catch (error) {
    console.error('❌ Error testing student data lookup:', error);
  } finally {
    await sequelize.close();
  }
}

testStudentDataLookup();