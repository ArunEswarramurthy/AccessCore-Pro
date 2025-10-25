const { StudentsResults, TestSession, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Clean up placeholder data from the database
 * This script removes all "Test Student" and other placeholder entries
 */
async function cleanupPlaceholderData() {
  const transaction = await sequelize.transaction();
  
  try {
    console.log('🧹 Starting cleanup of placeholder data...');
    
    // Define placeholder patterns to remove
    const placeholderPatterns = [
      'Test Student',
      'test@example.com',
      'john.doe@example.com',
      'John Doe',
      'Unknown Student',
      'SIN-559028',
      'SIN001'
    ];
    
    // Clean up StudentsResults table
    console.log('🔍 Cleaning StudentsResults table...');
    
    const placeholderResults = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: { [Op.in]: placeholderPatterns } },
          { userEmail: { [Op.in]: placeholderPatterns } },
          { sinNumber: { [Op.in]: placeholderPatterns } },
          { studentName: { [Op.like]: '%Test Student%' } },
          { userEmail: { [Op.like]: '%test@example.com%' } },
          { sinNumber: { [Op.like]: '%SIN-559028%' } }
        ]
      },
      transaction
    });
    
    console.log(`📊 Found ${placeholderResults.length} placeholder records in StudentsResults`);
    
    if (placeholderResults.length > 0) {
      // Log the placeholder records before deletion
      console.log('🗑️ Placeholder records to be deleted:');
      placeholderResults.forEach((record, index) => {
        console.log(`  ${index + 1}. Name: ${record.studentName}, Email: ${record.userEmail}, SIN: ${record.sinNumber}, Test: ${record.testName}`);
      });
      
      // Delete placeholder records
      const deletedCount = await StudentsResults.destroy({
        where: {
          [Op.or]: [
            { studentName: { [Op.in]: placeholderPatterns } },
            { userEmail: { [Op.in]: placeholderPatterns } },
            { sinNumber: { [Op.in]: placeholderPatterns } },
            { studentName: { [Op.like]: '%Test Student%' } },
            { userEmail: { [Op.like]: '%test@example.com%' } },
            { sinNumber: { [Op.like]: '%SIN-559028%' } }
          ]
        },
        transaction
      });
      
      console.log(`✅ Deleted ${deletedCount} placeholder records from StudentsResults`);
    } else {
      console.log('✅ No placeholder records found in StudentsResults');
    }
    
    // Check for any remaining suspicious records
    console.log('🔍 Checking for remaining suspicious records...');
    
    const suspiciousRecords = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: { [Op.like]: '%Unknown%' } },
          { studentName: { [Op.like]: '%Test%' } },
          { userEmail: { [Op.like]: '%example.com%' } },
          { department: { [Op.like]: '%Computer Science%' } }
        ]
      },
      attributes: ['studentName', 'userEmail', 'sinNumber', 'department', 'testName'],
      transaction
    });
    
    if (suspiciousRecords.length > 0) {
      console.log(`⚠️ Found ${suspiciousRecords.length} potentially suspicious records:`);
      suspiciousRecords.forEach((record, index) => {
        console.log(`  ${index + 1}. Name: ${record.studentName}, Email: ${record.userEmail}, SIN: ${record.sinNumber}, Dept: ${record.department}`);
      });
      console.log('📝 Please review these records manually if they appear to be placeholder data');
    } else {
      console.log('✅ No suspicious records found');
    }
    
    // Get current valid records count
    const validRecordsCount = await StudentsResults.count({ transaction });
    console.log(`📈 Total valid records remaining: ${validRecordsCount}`);
    
    await transaction.commit();
    console.log('🎉 Placeholder data cleanup completed successfully!');
    
    return {
      success: true,
      deletedCount: placeholderResults.length,
      remainingCount: validRecordsCount,
      suspiciousCount: suspiciousRecords.length
    };
    
  } catch (error) {
    await transaction.rollback();
    console.error('❌ Error during placeholder data cleanup:', error);
    throw error;
  }
}

/**
 * Verify that no placeholder data exists
 */
async function verifyCleanup() {
  try {
    console.log('🔍 Verifying cleanup results...');
    
    const placeholderCheck = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: { [Op.like]: '%Test Student%' } },
          { userEmail: { [Op.like]: '%test@example.com%' } },
          { sinNumber: { [Op.like]: '%SIN-559028%' } }
        ]
      },
      attributes: ['studentName', 'userEmail', 'sinNumber', 'testName']
    });
    
    if (placeholderCheck.length === 0) {
      console.log('✅ Verification passed: No placeholder data found');
      return true;
    } else {
      console.log(`❌ Verification failed: Found ${placeholderCheck.length} placeholder records still in database`);
      placeholderCheck.forEach((record, index) => {
        console.log(`  ${index + 1}. Name: ${record.studentName}, Email: ${record.userEmail}, SIN: ${record.sinNumber}`);
      });
      return false;
    }
  } catch (error) {
    console.error('❌ Error during verification:', error);
    return false;
  }
}

// Run the cleanup if this script is executed directly
if (require.main === module) {
  (async () => {
    try {
      console.log('🚀 Starting AccessCore Pro Database Cleanup');
      console.log('=' .repeat(50));
      
      const result = await cleanupPlaceholderData();
      
      console.log('=' .repeat(50));
      console.log('📊 Cleanup Summary:');
      console.log(`   Deleted Records: ${result.deletedCount}`);
      console.log(`   Remaining Records: ${result.remainingCount}`);
      console.log(`   Suspicious Records: ${result.suspiciousCount}`);
      
      // Verify cleanup
      const verified = await verifyCleanup();
      
      if (verified) {
        console.log('🎉 Database cleanup completed successfully!');
        console.log('✅ No more "Test Student" placeholder data will appear in admin reports');
      } else {
        console.log('⚠️ Some placeholder data may still exist. Please run the script again or check manually.');
      }
      
      process.exit(0);
    } catch (error) {
      console.error('💥 Fatal error during cleanup:', error);
      process.exit(1);
    }
  })();
}

module.exports = {
  cleanupPlaceholderData,
  verifyCleanup
};