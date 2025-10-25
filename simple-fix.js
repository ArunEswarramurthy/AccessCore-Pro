const { Passcode } = require('./backend/models');

async function simpleFix() {
  console.log('🔧 Quick Fix for Passcode 404 Errors');
  console.log('====================================');
  
  try {
    // Check database connection
    await Passcode.sequelize.authenticate();
    console.log('✅ Database connected');
    
    // Sync passcode table
    await Passcode.sync({ alter: true });
    console.log('✅ Passcode table synced');
    
    // Create student passcode if not exists
    let studentPasscode = await Passcode.findOne({ where: { type: 'student' } });
    if (!studentPasscode) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await Passcode.create({
        code,
        type: 'student',
        studentsUsed: 0,
        lastUpdated: new Date()
      });
      console.log('✅ Created student passcode:', code);
    } else {
      console.log('✅ Student passcode exists:', studentPasscode.code);
    }
    
    // Create supervisor passcode if not exists
    let supervisorPasscode = await Passcode.findOne({ where: { type: 'supervisor' } });
    if (!supervisorPasscode) {
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      await Passcode.create({
        code,
        type: 'supervisor',
        studentsUsed: 0,
        lastUpdated: new Date()
      });
      console.log('✅ Created supervisor passcode:', code);
    } else {
      console.log('✅ Supervisor passcode exists:', supervisorPasscode.code);
    }
    
    console.log('\n🎉 Fix complete! Refresh your frontend page.');
    
  } catch (error) {
    console.error('❌ Fix failed:', error.message);
  }
  
  process.exit(0);
}

simpleFix();