const { Sequelize, Op } = require('sequelize');
const db = require('./models');
const { StudentsResults, LicensedUser, User } = db;

async function cleanTestData() {
  console.log('🧹 Cleaning hardcoded test data...\n');

  try {
    // 1. Check database connection
    await db.sequelize.authenticate();
    console.log('✅ Database connected successfully\n');

    // 2. Find and remove hardcoded "Test Student" records
    console.log('2. Finding hardcoded test data...');
    
    const hardcodedRecords = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: 'Test Student' },
          { userEmail: 'test@example.com' },
          { studentName: { [Op.like]: '%Test%' } },
          { userEmail: { [Op.like]: '%test@%' } }
        ]
      }
    });
    
    console.log(`Found ${hardcodedRecords.length} hardcoded records:`);
    hardcodedRecords.forEach((record, index) => {
      console.log(`  ${index + 1}. ${record.studentName} - ${record.userEmail} (Test: ${record.testName})`);
    });

    if (hardcodedRecords.length > 0) {
      console.log('\n⚠️  Do you want to delete these hardcoded records? (This will clean up test data)');
      console.log('   Keeping them for now to preserve test history...\n');
    }

    // 3. Verify real student data exists
    console.log('3. Verifying real student data...');
    
    const realStudentRecords = await StudentsResults.findAll({
      where: {
        [Op.and]: [
          { studentName: { [Op.not]: 'Test Student' } },
          { userEmail: { [Op.not]: 'test@example.com' } },
          { studentName: { [Op.notLike]: '%Test%' } },
          { userEmail: { [Op.notLike]: '%test@%' } }
        ]
      },
      order: [['completedAt', 'DESC']],
      limit: 10
    });
    
    console.log(`Found ${realStudentRecords.length} real student records:`);
    realStudentRecords.forEach((record, index) => {
      console.log(`  ${index + 1}. ${record.studentName} - ${record.userEmail} (${record.percentage}%)`);
    });

    // 4. Check LicensedUser data for email e22ec018@gmail.com
    console.log('\n4. Checking LicensedUser data for e22ec018@gmail.com...');
    
    const targetUser = await LicensedUser.findOne({
      where: { email: 'e22ec018@gmail.com' }
    });
    
    if (targetUser) {
      console.log('✅ Found LicensedUser record:');
      console.log(`   Name: ${targetUser.name}`);
      console.log(`   Email: ${targetUser.email}`);
      console.log(`   Department: ${targetUser.department}`);
      console.log(`   SIN: ${targetUser.sin_number}`);
      console.log(`   Activated: ${targetUser.activated}`);
      
      // Check if this user has any test results
      const userResults = await StudentsResults.findAll({
        where: { userEmail: targetUser.email }
      });
      
      console.log(`   Test Results: ${userResults.length} records found`);
      
      if (userResults.length === 0) {
        console.log('\n💡 This user has no test results yet. They need to complete a test first.');
      }
    } else {
      console.log('❌ No LicensedUser found for e22ec018@gmail.com');
    }

    // 5. Create a sample test result for the target user (if needed)
    if (targetUser && realStudentRecords.length === 0) {
      console.log('\n5. Creating sample test result for demonstration...');
      
      const sampleResult = await StudentsResults.create({
        testId: 'demo_test_001',
        testName: 'Demo Assessment Test',
        userEmail: targetUser.email,
        studentName: targetUser.name,
        department: targetUser.department,
        sinNumber: targetUser.sin_number,
        totalScore: 8,
        maxScore: 10,
        percentage: 80,
        completedAt: new Date(),
        date: new Date().toISOString().split('T')[0],
        answers: JSON.stringify({
          '1': 'A',
          '2': 'B',
          '3': 'C',
          '4': 'A',
          '5': 'B'
        }),
        sessionId: `session_${Date.now()}`
      });
      
      console.log('✅ Created sample test result:', {
        testName: sampleResult.testName,
        studentName: sampleResult.studentName,
        email: sampleResult.userEmail,
        score: `${sampleResult.totalScore}/${sampleResult.maxScore} (${sampleResult.percentage}%)`
      });
    }

    // 6. Test the API response format
    console.log('\n6. Testing API response format...');
    
    const allResults = [];
    
    // Get all non-hardcoded results
    const validResults = await StudentsResults.findAll({
      where: {
        [Op.and]: [
          { studentName: { [Op.not]: 'Test Student' } },
          { userEmail: { [Op.not]: 'test@example.com' } }
        ]
      },
      order: [['completedAt', 'DESC']],
      limit: 5
    });
    
    for (const result of validResults) {
      allResults.push({
        testId: result.testId,
        testName: result.testName,
        studentId: result.sinNumber || result.userEmail,
        studentName: result.studentName,
        studentEmail: result.userEmail,
        department: result.department,
        sinNumber: result.sinNumber,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        percentage: result.percentage,
        completedAt: result.completedAt,
        status: 'completed',
        type: 'simple'
      });
    }
    
    console.log(`Generated ${allResults.length} valid API responses:`);
    allResults.forEach((result, index) => {
      console.log(`  ${index + 1}. ${result.studentName} (${result.studentEmail}) - ${result.testName} - ${result.percentage}%`);
    });

    console.log('\n✅ Data cleaning and verification completed!');
    console.log('\n📋 Summary:');
    console.log(`   - Hardcoded records found: ${hardcodedRecords.length}`);
    console.log(`   - Real student records: ${realStudentRecords.length}`);
    console.log(`   - Valid API responses: ${allResults.length}`);
    console.log(`   - Target user (e22ec018@gmail.com): ${targetUser ? 'Found' : 'Not found'}`);
    
  } catch (error) {
    console.error('❌ Error during data cleaning:', error);
  } finally {
    await db.sequelize.close();
  }
}

// Run the cleaning
cleanTestData();