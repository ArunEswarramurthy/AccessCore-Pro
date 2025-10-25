const { Test } = require('./models');

const makeTestAvailable = async () => {
  try {
    // Make CURRENT_FRONTEND_TEST available for immediate testing
    const result = await Test.update({
      status: 'scheduled',
      testDate: new Date().toISOString().split('T')[0], // Today
      startTime: '00:00:00', // Available all day
      windowTime: 1440 // 24 hours window
    }, {
      where: { testId: 'CURRENT_FRONTEND_TEST' }
    });
    
    console.log(`Updated ${result[0]} test(s) to be available now`);
    console.log('✅ Test CURRENT_FRONTEND_TEST is now available at:');
    console.log('   http://localhost:8080/student/test/CURRENT_FRONTEND_TEST');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    process.exit(0);
  }
};

makeTestAvailable();