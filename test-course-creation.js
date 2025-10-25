const fetch = require('node-fetch');

async function testCourseCreation() {
  try {
    console.log('🧪 Testing course creation with modules and content...');
    
    const courseData = {
      title: 'Test Course with Modules',
      description: 'A test course to verify module and content creation',
      category: 'Programming',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 120,
      modules: [
        {
          title: 'Module 1: Introduction',
          description: 'Introduction to the course',
          orderIndex: 1,
          contents: [
            {
              title: 'Welcome Video',
              type: 'video',
              content: '',
              videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              orderIndex: 1,
              duration: 10
            },
            {
              title: 'Course Overview',
              type: 'text',
              content: 'This is an overview of what you will learn in this course.',
              videoUrl: '',
              orderIndex: 2,
              duration: 5
            },
            {
              title: 'Coding Challenge',
              type: 'coding',
              content: 'Write a simple Hello World program',
              videoUrl: '',
              orderIndex: 3,
              duration: 30
            }
          ]
        },
        {
          title: 'Module 2: Advanced Topics',
          description: 'Advanced concepts and practices',
          orderIndex: 2,
          contents: [
            {
              title: 'Quiz: Test Your Knowledge',
              type: 'quiz',
              content: 'A quiz to test what you have learned',
              videoUrl: '',
              orderIndex: 1,
              duration: 15
            }
          ]
        }
      ]
    };

    const response = await fetch('http://localhost:5000/api/admin/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dummy-token'
      },
      body: JSON.stringify(courseData)
    });

    const result = await response.json();
    
    if (result.success) {
      console.log('✅ Course created successfully!');
      console.log(`📚 Course ID: ${result.course.id}`);
      console.log(`📖 Modules: ${result.course.modules?.length || 0}`);
      
      let totalContent = 0;
      result.course.modules?.forEach(module => {
        totalContent += module.contents?.length || 0;
        console.log(`  📝 ${module.title}: ${module.contents?.length || 0} content items`);
      });
      
      console.log(`📄 Total Content Items: ${totalContent}`);
      
      // Test fetching the course
      console.log('\n🔍 Testing course retrieval...');
      const fetchResponse = await fetch('http://localhost:5000/api/admin/courses', {
        headers: {
          'Authorization': 'Bearer dummy-token'
        }
      });
      
      const fetchResult = await fetchResponse.json();
      if (fetchResult.success) {
        const createdCourse = fetchResult.courses.find(c => c.id === result.course.id);
        if (createdCourse) {
          console.log('✅ Course retrieved successfully!');
          console.log(`📚 Retrieved course: ${createdCourse.title}`);
          console.log(`📖 Retrieved modules: ${createdCourse.modules?.length || 0}`);
        } else {
          console.log('❌ Course not found in retrieval');
        }
      } else {
        console.log('❌ Failed to retrieve courses:', fetchResult.message);
      }
      
    } else {
      console.log('❌ Failed to create course:', result.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testCourseCreation();