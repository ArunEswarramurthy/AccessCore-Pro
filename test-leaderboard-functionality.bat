@echo off
echo Testing Licensed Users Leaderboard Functionality...
echo.

echo 1. Testing backend API endpoints...
cd backend
node -e "
const { LicensedUser, TestSession } = require('./models');

async function testLeaderboard() {
  try {
    console.log('🔍 Testing leaderboard data...');
    
    // Check if we have licensed users
    const licensedCount = await LicensedUser.count({ where: { activated: true } });
    console.log('✅ Licensed users found:', licensedCount);
    
    if (licensedCount === 0) {
      console.log('⚠️  No licensed users found. Creating sample data...');
      
      // Create sample licensed user
      const sampleUser = await LicensedUser.create({
        name: 'Test Student',
        email: 'test@example.com',
        department: 'CSE',
        sinNumber: 'TEST001',
        activated: true
      });
      
      console.log('✅ Created sample licensed user:', sampleUser.id);
    }
    
    // Check test sessions
    const sessionCount = await TestSession.count({ where: { status: 'completed' } });
    console.log('✅ Completed test sessions found:', sessionCount);
    
    if (sessionCount === 0) {
      console.log('⚠️  No completed test sessions found.');
      console.log('💡 To see leaderboard data, students need to complete tests.');
    }
    
    console.log('✅ Leaderboard backend test completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

testLeaderboard();
"

echo.
echo 2. Testing API endpoints...
curl -s http://localhost:5000/api/leaderboard >nul 2>&1
if %errorlevel%==0 (
    echo ✅ Leaderboard API endpoint responding
) else (
    echo ❌ Leaderboard API endpoint not responding - ensure backend is running
)

echo.
echo 3. Checking frontend files...
if exist "frontend\src\components\Leaderboard.tsx" (
    echo ✅ Leaderboard component exists
) else (
    echo ❌ Leaderboard component missing
)

if exist "frontend\src\pages\StudentLeaderboard.tsx" (
    echo ✅ StudentLeaderboard page exists
) else (
    echo ❌ StudentLeaderboard page missing
)

echo.
echo ✅ Leaderboard functionality test completed!
echo.
echo To use the leaderboard:
echo 1. Ensure backend is running: cd backend && npm run dev
echo 2. Ensure frontend is running: cd frontend && npm run dev
echo 3. Navigate to: http://localhost:8080/student/leaderboard
echo 4. Or use the "Leaderboard" link in student navigation
echo.
echo Features available:
echo - Dynamic leaderboard for licensed users
echo - Filter by department (CSE, ECE, IT, etc.)
echo - Switch between Licensed Users, Practice Users, All Users
echo - Auto-refresh every 30 seconds
echo - Real-time statistics
echo - Ranking based on average score, test count, total points
echo.
pause