const { Course, CourseModule, CourseContent } = require('./backend/models');

async function testCourseCreation() {
  try {
    console.log('🧪 Testing Course Creation...');

    // Test 1: Create a course
    const course = await Course.create({
      title: 'Test JavaScript Course',
      description: 'A test course for JavaScript fundamentals',
      category: 'Programming',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 120,
      createdBy: 1,
      isPublished: true,
      publishDate: new Date()
    });

    console.log('✅ Course created:', course.title);

    // Test 2: Create a module
    const module = await CourseModule.create({
      courseId: course.id,
      title: 'Introduction to JavaScript',
      description: 'Learn the basics of JavaScript',
      orderIndex: 1
    });

    console.log('✅ Module created:', module.title);

    // Test 3: Create content
    const content = await CourseContent.create({
      moduleId: module.id,
      title: 'Variables and Data Types',
      type: 'text',
      content: 'JavaScript variables can store different types of data...',
      orderIndex: 1,
      duration: 15
    });

    console.log('✅ Content created:', content.title);

    // Test 4: Fetch course with modules and content
    const fullCourse = await Course.findByPk(course.id, {
      include: [{
        model: CourseModule,
        as: 'modules',
        include: [{
          model: CourseContent,
          as: 'contents'
        }]
      }]
    });

    console.log('✅ Full course fetched with', fullCourse.modules.length, 'modules');
    console.log('✅ Module has', fullCourse.modules[0].contents.length, 'content items');

    console.log('\n🎉 All course tests passed! Course creation is working correctly.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Details:', error);
  }
}

testCourseCreation();