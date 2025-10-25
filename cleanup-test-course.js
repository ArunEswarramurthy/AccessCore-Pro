const { Course } = require('./backend/models');

async function cleanup() {
  try {
    await Course.destroy({ where: { title: ['Test Course', 'System Test Course'] } });
    console.log('✅ Test courses cleaned up');
  } catch (error) {
    console.error('❌ Cleanup error:', error.message);
  }
}

cleanup();