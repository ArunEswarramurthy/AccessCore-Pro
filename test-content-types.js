const { Course, CourseModule, CourseContent } = require('./backend/models');

async function testAllContentTypes() {
  try {
    console.log('🧪 Testing All Content Types...');

    // Create test course
    const course = await Course.create({
      title: 'Content Types Demo Course',
      description: 'Demonstrating all content types functionality',
      category: 'Demo',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 60,
      createdBy: 1,
      isPublished: true,
      publishDate: new Date()
    });

    // Create module
    const module = await CourseModule.create({
      courseId: course.id,
      title: 'All Content Types',
      description: 'Testing different content types',
      orderIndex: 1
    });

    // Test Text Content
    await CourseContent.create({
      moduleId: module.id,
      title: 'Text Lesson: Introduction',
      type: 'text',
      content: 'This is a comprehensive text lesson explaining key concepts. Students will learn fundamental principles through detailed explanations and examples.',
      orderIndex: 1,
      duration: 10
    });

    // Test Video Content
    await CourseContent.create({
      moduleId: module.id,
      title: 'Video Tutorial: JavaScript Basics',
      type: 'video',
      videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk',
      orderIndex: 2,
      duration: 25
    });

    // Test Document Content
    await CourseContent.create({
      moduleId: module.id,
      title: 'Study Guide PDF',
      type: 'document',
      content: 'Comprehensive study guide with examples, exercises, and reference materials for download.',
      orderIndex: 3,
      duration: 5
    });

    // Test Quiz Content
    await CourseContent.create({
      moduleId: module.id,
      title: 'Knowledge Check Quiz',
      type: 'quiz',
      content: 'Quick quiz to test your understanding of the concepts covered in this module. Immediate feedback provided.',
      orderIndex: 4,
      duration: 8
    });

    // Test Assessment Content
    await CourseContent.create({
      moduleId: module.id,
      title: 'Module Assessment',
      type: 'test',
      content: 'Formal assessment covering all topics in this module. Must achieve 70% to progress to next module.',
      orderIndex: 5,
      duration: 20
    });

    console.log('✅ All content types created successfully!');
    console.log('📊 Test Course Details:');
    console.log(`   Course: ${course.title}`);
    console.log(`   Module: ${module.title}`);
    console.log('   Content Types:');
    console.log('   ✅ Text Content');
    console.log('   ✅ Video Content (YouTube)');
    console.log('   ✅ Document Content');
    console.log('   ✅ Quiz Content');
    console.log('   ✅ Test Content');
    console.log('');
    console.log('🎯 Test the course at:');
    console.log('   Admin: http://localhost:8080/admin/courses');
    console.log('   Student: http://localhost:8080/student/courses');

  } catch (error) {
    console.error('❌ Error testing content types:', error.message);
  }
}

testAllContentTypes();