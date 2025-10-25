@echo off
echo Testing Display Result Feature...
echo.

echo 1. Running database migration...
call run-display-result-migration.bat

echo.
echo 2. Testing backend API endpoints...
cd backend
node -e "
const { Test } = require('./models');

async function testFeature() {
  try {
    console.log('🔍 Testing Test model with new fields...');
    
    // Test creating a test with displayResult
    const testData = {
      testId: 'TEST_' + Date.now(),
      name: 'Display Result Test ' + Date.now(),
      description: 'Test for display result feature',
      displayResult: false,
      resultsReleased: false
    };
    
    const test = await Test.create(testData);
    console.log('✅ Created test with displayResult:', test.displayResult);
    console.log('✅ Created test with resultsReleased:', test.resultsReleased);
    
    // Test updating the fields
    await test.update({ displayResult: true, resultsReleased: true });
    console.log('✅ Updated displayResult to:', test.displayResult);
    console.log('✅ Updated resultsReleased to:', test.resultsReleased);
    
    // Clean up
    await test.destroy();
    console.log('✅ Test completed successfully!');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testFeature();
"

echo.
echo 3. Feature test completed!
echo.
echo To test the full functionality:
echo - Start backend: cd backend && npm run dev
echo - Start frontend: cd frontend && npm run dev
echo - Go to /admin/create-test and look for Display Result toggle
echo - Create a test with Display Result OFF
echo - Take the test and verify completion screen shows
echo - Go to /admin/reports and test Release Results button
echo.
pause