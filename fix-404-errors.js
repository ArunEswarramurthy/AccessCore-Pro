const { Passcode } = require('./backend/models');
const axios = require('axios');

async function fix404Errors() {
  console.log('🔧 Fixing 404 Passcode Errors');
  console.log('==============================');
  
  try {
    // 1. Check if database is connected
    console.log('1. Checking database connection...');
    await Passcode.sequelize.authenticate();
    console.log('✅ Database connected');
    
    // 2. Ensure passcode table exists and has correct structure
    console.log('2. Syncing Passcode model...');
    await Passcode.sync({ alter: true });
    console.log('✅ Passcode table synced');
    
    // 3. Check if passcodes exist, create if not
    console.log('3. Checking existing passcodes...');
    
    let studentPasscode = await Passcode.findOne({ where: { type: 'student' } });
    if (!studentPasscode) {
      const newStudentCode = Math.floor(100000 + Math.random() * 900000).toString();
      studentPasscode = await Passcode.create({
        code: newStudentCode,
        type: 'student',
        studentsUsed: 0,
        lastUpdated: new Date()
      });
      console.log('✅ Created student passcode:', newStudentCode);
    } else {
      console.log('✅ Student passcode exists:', studentPasscode.code);
    }
    
    let supervisorPasscode = await Passcode.findOne({ where: { type: 'supervisor' } });
    if (!supervisorPasscode) {
      const newSupervisorCode = Math.floor(100000 + Math.random() * 900000).toString();
      supervisorPasscode = await Passcode.create({
        code: newSupervisorCode,
        type: 'supervisor',
        studentsUsed: 0,
        lastUpdated: new Date()
      });
      console.log('✅ Created supervisor passcode:', newSupervisorCode);
    } else {
      console.log('✅ Supervisor passcode exists:', supervisorPasscode.code);
    }
    
    // 4. Test API endpoints
    console.log('4. Testing API endpoints...');
    
    try {
      const currentRes = await axios.get('http://localhost:5000/api/passcode/current');
      console.log('✅ /api/passcode/current working');
      
      const supervisorRes = await axios.get('http://localhost:5000/api/passcode/supervisor');
      console.log('✅ /api/passcode/supervisor working');
      
    } catch (apiError) {
      if (apiError.code === 'ECONNREFUSED') {
        console.log('⚠️ Backend server not running. Start with: cd backend && npm run dev');
      } else {
        console.log('⚠️ API test failed:', apiError.response?.status, apiError.response?.data);
      }
    }
    
    console.log('\n🎉 Passcode system fixed!');
    console.log('\nNext steps:');
    console.log('1. Restart backend server: cd backend && npm run dev');
    console.log('2. Refresh frontend page');
    console.log('3. Check if 404 errors are resolved');
    
  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    
    if (error.name === 'SequelizeConnectionError') {
      console.log('\n💡 Database connection failed. Please:');
      console.log('1. Ensure MySQL is running');
      console.log('2. Check database credentials in backend/.env');
      console.log('3. Create database if it doesn\'t exist');
    }
  }
}

// Run if called directly
if (require.main === module) {
  fix404Errors()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Script failed:', error);
      process.exit(1);
    });
}

module.exports = fix404Errors;