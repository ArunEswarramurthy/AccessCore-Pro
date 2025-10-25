const { LicensedUser, User, StudentsResults } = require('../models');

/**
 * Verify that licensed users exist and check data integrity
 */
async function verifyLicensedUsers() {
  try {
    console.log('🔍 Verifying Licensed Users and Data Integrity...');
    console.log('=' .repeat(60));
    
    // Check LicensedUser table
    const licensedUsers = await LicensedUser.findAll({
      attributes: ['id', 'name', 'email', 'department', 'sin_number'],
      limit: 10
    });
    
    console.log(`📊 Licensed Users Count: ${licensedUsers.length}`);
    
    if (licensedUsers.length === 0) {
      console.log('❌ NO LICENSED USERS FOUND!');
      console.log('');
      console.log('This is why you see "Test Student" in reports.');
      console.log('');
      console.log('To fix this:');
      console.log('1. Go to http://localhost:8080/admin/license');
      console.log('2. Add licensed users with real student data');
      console.log('3. Make sure students use the same email when taking tests');
      console.log('');
      return false;
    }
    
    console.log('✅ Licensed Users Found:');
    licensedUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name} (${user.email}) - ${user.department} - SIN: ${user.sin_number}`);
    });
    
    // Check User table
    const users = await User.findAll({
      attributes: ['id', 'name', 'email'],
      limit: 5
    });
    
    console.log(`\n📊 Regular Users Count: ${users.length}`);
    if (users.length > 0) {
      console.log('✅ Regular Users Found:');
      users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email})`);
      });
    }
    
    // Check StudentsResults for any remaining placeholder data
    const placeholderResults = await StudentsResults.findAll({
      where: {
        studentName: ['Test Student', 'John Doe', 'Unknown Student']
      },
      attributes: ['studentName', 'userEmail', 'sinNumber', 'testName'],
      limit: 5
    });
    
    if (placeholderResults.length > 0) {
      console.log(`\n❌ Found ${placeholderResults.length} placeholder records still in database:`);
      placeholderResults.forEach((record, index) => {
        console.log(`  ${index + 1}. ${record.studentName} (${record.userEmail}) - ${record.testName}`);
      });
      console.log('\n🔧 Run cleanup-placeholder-data.js to remove these');
    } else {
      console.log('\n✅ No placeholder data found in StudentsResults');
    }
    
    // Check for valid test results
    const validResults = await StudentsResults.findAll({
      attributes: ['studentName', 'userEmail', 'testName'],
      limit: 5,
      order: [['completedAt', 'DESC']]
    });
    
    console.log(`\n📊 Recent Test Results Count: ${validResults.length}`);
    if (validResults.length > 0) {
      console.log('📋 Recent Test Results:');
      validResults.forEach((result, index) => {
        console.log(`  ${index + 1}. ${result.studentName} (${result.userEmail}) - ${result.testName}`);
      });
    }
    
    console.log('\n' + '=' .repeat(60));
    
    if (licensedUsers.length > 0 && placeholderResults.length === 0) {
      console.log('🎉 VERIFICATION PASSED!');
      console.log('✅ Licensed users exist');
      console.log('✅ No placeholder data found');
      console.log('✅ System should show real student data in reports');
      return true;
    } else {
      console.log('⚠️ VERIFICATION ISSUES FOUND');
      if (licensedUsers.length === 0) {
        console.log('❌ No licensed users - add them via admin panel');
      }
      if (placeholderResults.length > 0) {
        console.log('❌ Placeholder data exists - run cleanup script');
      }
      return false;
    }
    
  } catch (error) {
    console.error('❌ Error during verification:', error);
    return false;
  }
}

// Run verification if this script is executed directly
if (require.main === module) {
  (async () => {
    try {
      const success = await verifyLicensedUsers();
      process.exit(success ? 0 : 1);
    } catch (error) {
      console.error('💥 Fatal error:', error);
      process.exit(1);
    }
  })();
}

module.exports = {
  verifyLicensedUsers
};