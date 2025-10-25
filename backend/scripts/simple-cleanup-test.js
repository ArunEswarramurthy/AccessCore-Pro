const { StudentsResults, sequelize } = require('../models');
const { Op } = require('sequelize');

async function simpleCleanupAndTest() {
  try {
    console.log('🧹 CLEANING PLACEHOLDER DATA...');
    
    // Delete placeholder records
    const deleted = await StudentsResults.destroy({
      where: {
        [Op.or]: [
          { studentName: 'Test Student' },
          { studentName: 'John Doe' },
          { userEmail: 'test@example.com' },
          { userEmail: 'john.doe@example.com' }
        ]
      }
    });
    
    console.log(`✅ Deleted ${deleted} placeholder records`);
    
    // Check remaining records
    const remaining = await StudentsResults.findAll({
      attributes: ['studentName', 'userEmail', 'testName'],
      limit: 5
    });
    
    console.log(`📊 Remaining records: ${remaining.length}`);
    remaining.forEach((record, i) => {
      console.log(`  ${i+1}. ${record.studentName} (${record.userEmail}) - ${record.testName}`);
    });
    
    console.log('\n🎉 CLEANUP COMPLETE!');
    console.log('Now restart backend and check /admin/test-reports');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

simpleCleanupAndTest();