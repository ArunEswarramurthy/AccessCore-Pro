const { Course } = require('./backend/models');

async function deleteSampleCourses() {
  try {
    console.log('🗑️ Deleting sample courses...');
    
    const deleted = await Course.destroy({
      where: {
        title: [
          'Test JavaScript Course',
          'Complete Web Development Bootcamp'
        ]
      }
    });
    
    console.log(`✅ Deleted ${deleted} sample courses`);
    console.log('🎯 Database is now clean and ready for new courses');
    
  } catch (error) {
    console.error('❌ Error deleting courses:', error.message);
  }
}

deleteSampleCourses();