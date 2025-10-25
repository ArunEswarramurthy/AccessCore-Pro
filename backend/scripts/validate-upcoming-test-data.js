const { TestSession, StudentsResults, User, LicensedUser, Test, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * Comprehensive validation script for upcoming test data integrity
 * Ensures student information is properly captured and displayed in admin reports
 */

async function validateUpcomingTestData() {
  console.log('🔍 VALIDATING UPCOMING TEST DATA INTEGRITY');
  console.log('==========================================');
  
  const issues = [];
  const fixes = [];
  
  try {
    // 1. Check for placeholder data in existing records
    console.log('\n1. Checking for placeholder data...');
    
    const placeholderResults = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: 'Test Student' },
          { userEmail: 'test@example.com' },
          { studentName: { [Op.like]: '%placeholder%' } },
          { userEmail: { [Op.like]: '%placeholder%' } }
        ]
      }
    });
    
    if (placeholderResults.length > 0) {
      issues.push(`Found ${placeholderResults.length} records with placeholder data`);
      console.log(`❌ Found ${placeholderResults.length} placeholder records`);
      
      for (const record of placeholderResults) {
        console.log(`   - Test: ${record.testName}, Student: ${record.studentName}, Email: ${record.userEmail}`);
      }
    } else {
      console.log('✅ No placeholder data found');
    }
    
    // 2. Validate student lookup functions
    console.log('\n2. Testing student lookup functions...');
    
    // Test with known email
    const testEmail = 'e22ec018@gmail.com';
    const licensedUser = await LicensedUser.findOne({
      where: { email: testEmail }
    });
    
    if (licensedUser) {
      console.log(`✅ LicensedUser lookup working: ${licensedUser.name} (${licensedUser.email})`);
      console.log(`   Department: ${licensedUser.department || 'N/A'}`);
      console.log(`   SIN: ${licensedUser.sin_number || 'N/A'}`);
    } else {
      issues.push('LicensedUser lookup failed for known email');
      console.log(`❌ LicensedUser lookup failed for ${testEmail}`);
    }
    
    // 3. Check test session creation logic
    console.log('\n3. Validating test session creation...');
    
    const recentSessions = await TestSession.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']]
    });
    
    for (const session of recentSessions) {
      console.log(`Session ${session.id}: studentId=${session.studentId}`);
      
      // Test the lookup logic
      let foundStudent = null;
      
      // Email-based lookup
      if (session.studentId && session.studentId.includes('@')) {
        foundStudent = await LicensedUser.findOne({
          where: { email: session.studentId }
        });
        
        if (foundStudent) {
          console.log(`  ✅ Email lookup successful: ${foundStudent.name}`);
        } else {
          console.log(`  ❌ Email lookup failed for: ${session.studentId}`);
          issues.push(`Email lookup failed for session ${session.id}`);
        }
      }
      
      // Numeric ID lookup
      else {
        const numericId = parseInt(session.studentId);
        if (!isNaN(numericId)) {
          const user = await User.findByPk(numericId);
          if (user) {
            console.log(`  ✅ User lookup successful: ${user.name || user.email}`);
            
            // Check for corresponding LicensedUser
            const licensedUser = await LicensedUser.findOne({
              where: { email: user.email }
            });
            
            if (licensedUser) {
              console.log(`    ✅ Corresponding LicensedUser found: ${licensedUser.name}`);
            } else {
              console.log(`    ⚠️ No corresponding LicensedUser for: ${user.email}`);
            }
          } else {
            console.log(`  ❌ User lookup failed for ID: ${session.studentId}`);
            issues.push(`User lookup failed for session ${session.id}`);
          }
        }
      }
    }
    
    // 4. Validate admin report data sources
    console.log('\n4. Validating admin report data sources...');
    
    const testResults = await StudentsResults.findAll({
      limit: 5,
      order: [['completedAt', 'DESC']]
    });
    
    for (const result of testResults) {
      console.log(`Result: ${result.testName} - ${result.studentName} (${result.userEmail})`);
      
      // Check if this is real data
      if (result.studentName === 'Test Student' || result.userEmail === 'test@example.com') {
        console.log(`  ❌ Placeholder data detected`);
        issues.push(`Placeholder data in result for test ${result.testName}`);
      } else {
        console.log(`  ✅ Real student data`);
      }
      
      // Validate required fields
      const requiredFields = ['testId', 'testName', 'userEmail', 'studentName', 'totalScore', 'maxScore'];
      for (const field of requiredFields) {
        if (!result[field] && result[field] !== 0) {
          console.log(`  ❌ Missing required field: ${field}`);
          issues.push(`Missing ${field} in result for test ${result.testName}`);
        }
      }
    }
    
    // 5. Test the complete flow simulation
    console.log('\n5. Simulating upcoming test flow...');
    
    const testUser = await LicensedUser.findOne({
      where: { email: testEmail }
    });
    
    if (testUser) {
      console.log(`✅ Test user found: ${testUser.name} (${testUser.email})`);
      console.log(`   Department: ${testUser.department}`);
      console.log(`   SIN: ${testUser.sin_number}`);
      
      // Simulate what would happen in test completion
      const simulatedResult = {
        testId: 'TEST_001',
        testName: 'Sample Upcoming Test',
        userEmail: testUser.email,
        studentName: testUser.name,
        department: testUser.department,
        sinNumber: testUser.sin_number,
        totalScore: 85,
        maxScore: 100,
        percentage: 85
      };
      
      console.log('✅ Simulated result would be:');
      console.log(`   Test: ${simulatedResult.testName}`);
      console.log(`   Student: ${simulatedResult.studentName}`);
      console.log(`   Email: ${simulatedResult.userEmail}`);
      console.log(`   Department: ${simulatedResult.department}`);
      console.log(`   SIN: ${simulatedResult.sinNumber}`);
      console.log(`   Score: ${simulatedResult.totalScore}/${simulatedResult.maxScore} (${simulatedResult.percentage}%)`);
    }
    
    // 6. Check database schema
    console.log('\n6. Validating database schema...');
    
    try {
      const [results] = await sequelize.query(`
        DESCRIBE students_results
      `);
      
      const requiredColumns = [
        'testId', 'testName', 'userEmail', 'studentName', 
        'department', 'sin_number', 'totalScore', 'maxScore', 
        'percentage', 'completedAt', 'sessionId'
      ];
      
      const existingColumns = results.map(row => row.Field);
      
      for (const column of requiredColumns) {
        if (existingColumns.includes(column)) {
          console.log(`✅ Column exists: ${column}`);
        } else {
          console.log(`❌ Missing column: ${column}`);
          issues.push(`Missing database column: ${column}`);
        }
      }
    } catch (error) {
      console.log(`❌ Schema validation failed: ${error.message}`);
      issues.push(`Schema validation error: ${error.message}`);
    }
    
    // 7. Generate summary report
    console.log('\n==========================================');
    console.log('📋 VALIDATION SUMMARY');
    console.log('==========================================');
    
    if (issues.length === 0) {
      console.log('🎉 ALL VALIDATIONS PASSED!');
      console.log('✅ System is ready for upcoming tests');
      console.log('✅ Student data will be properly captured and displayed');
      console.log('✅ No placeholder data issues detected');
      console.log('✅ Database schema is complete');
      console.log('✅ Lookup functions are working correctly');
    } else {
      console.log(`❌ FOUND ${issues.length} ISSUES:`);
      issues.forEach((issue, index) => {
        console.log(`   ${index + 1}. ${issue}`);
      });
      
      console.log('\n🔧 RECOMMENDED ACTIONS:');
      console.log('1. Run fix-complete-schema.bat if schema issues exist');
      console.log('2. Clean up any placeholder data found');
      console.log('3. Verify LicensedUser table has complete student information');
      console.log('4. Test with a real student login before upcoming tests');
    }
    
    // 8. Provide checklist for upcoming tests
    console.log('\n📝 PRE-TEST CHECKLIST:');
    console.log('□ Database schema is complete (all required columns exist)');
    console.log('□ No placeholder data in StudentsResults table');
    console.log('□ LicensedUser table contains student information (name, email, department, SIN)');
    console.log('□ Student lookup functions work for both email and numeric IDs');
    console.log('□ Test session creation captures real user information');
    console.log('□ Admin reports display actual student data, not placeholders');
    console.log('□ Test with real student account before live test');
    
    return {
      success: issues.length === 0,
      issues,
      fixes,
      totalIssues: issues.length
    };
    
  } catch (error) {
    console.error('❌ Validation failed:', error);
    return {
      success: false,
      error: error.message,
      issues: [...issues, `Validation error: ${error.message}`],
      fixes,
      totalIssues: issues.length + 1
    };
  }
}

// Run validation if called directly
if (require.main === module) {
  validateUpcomingTestData()
    .then(result => {
      console.log('\n🏁 Validation completed');
      process.exit(result.success ? 0 : 1);
    })
    .catch(error => {
      console.error('❌ Validation script failed:', error);
      process.exit(1);
    });
}

module.exports = { validateUpcomingTestData };