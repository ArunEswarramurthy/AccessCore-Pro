const { Course } = require('./backend/models');

async function publishSampleCourse() {
  try {
    console.log('📢 Publishing sample course...');
    
    await Course.update(
      { 
        isPublished: true, 
        publishDate: new Date() 
      },
      { 
        where: { title: 'Complete Web Development Bootcamp' } 
      }
    );
    
    console.log('✅ Sample course published successfully!');
    console.log('🎯 Now accessible to students at: http://localhost:8080/student/courses');
    
  } catch (error) {
    console.error('❌ Error publishing course:', error.message);
  }
}

publishSampleCourse();