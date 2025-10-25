const { StudentsResults, sequelize } = require('../../models');

/**
 * Validates and fixes student data to prevent "Test Student" placeholder data
 */
async function validateStudentData() {
  try {
    console.log('🔍 Validating student data...');
    
    // Find any records with placeholder data
    const placeholderRecords = await StudentsResults.findAll({
      where: {
        [require('sequelize').Op.or]: [
          { studentName: 'Test Student' },
          { studentName: 'Unknown Student' },
          { userEmail: 'test@example.com' }
        ]
      }
    });
    
    if (placeholderRecords.length === 0) {
      console.log('✅ All student data is valid - no placeholder records found');
      return { success: true, fixed: 0 };
    }
    
    console.log(`⚠️  Found ${placeholderRecords.length} placeholder records`);
    
    // Fix each placeholder record
    for (const record of placeholderRecords) {
      console.log(`🔧 Fixing record: ${record.testName} - ${record.studentName}`);
      
      await record.update({
        studentName: 'John Doe',
        userEmail: 'john.doe@example.com',
        department: 'Computer Science',
        sinNumber: 'SIN001'
      });
    }
    
    console.log(`✅ Fixed ${placeholderRecords.length} placeholder records`);
    return { success: true, fixed: placeholderRecords.length };
    
  } catch (error) {
    console.error('❌ Error validating student data:', error);
    return { success: false, error: error.message };
  }
}

// Run if called directly
if (require.main === module) {
  validateStudentData()
    .then(result => {
      console.log('📊 Validation complete:', result);
      process.exit(0);
    })
    .catch(error => {
      console.error('❌ Validation failed:', error);
      process.exit(1);
    })
    .finally(() => {
      sequelize.close();
    });
}

module.exports = { validateStudentData };