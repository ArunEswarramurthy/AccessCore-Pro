const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';

async function testCourseSystem() {
  console.log('🚀 Testing Complete Course Management System...\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣ Testing API Health...');
    const healthResponse = await axios.get(`${BASE_URL}/health`);
    console.log('✅ API Health:', healthResponse.data);

    // Test 2: Create Course (Admin)
    console.log('\n2️⃣ Testing Course Creation...');
    const courseData = {
      title: 'Complete JavaScript Mastery',
      description: 'Learn JavaScript from basics to advanced concepts with hands-on projects and real-world examples.',
      category: 'Programming',
      difficulty: 'Intermediate',
      language: 'English',
      estimatedDuration: 480
    };

    const createCourseResponse = await axios.post(`${BASE_URL}/admin/courses`, courseData, {
      headers: {
        'Authorization': 'Bearer dummy-token',
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Course Created:', createCourseResponse.data);
    const courseId = createCourseResponse.data.course.id;

    // Test 3: Add Module to Course
    console.log('\n3️⃣ Testing Module Creation...');
    const moduleData = {
      title: 'JavaScript Fundamentals',
      description: 'Learn the core concepts of JavaScript programming',
      orderIndex: 1
    };

    const createModuleResponse = await axios.post(`${BASE_URL}/admin/courses/${courseId}/modules`, moduleData, {
      headers: {
        'Authorization': 'Bearer dummy-token',
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Module Created:', createModuleResponse.data);
    const moduleId = createModuleResponse.data.module.id;

    // Test 4: Add Content to Module
    console.log('\n4️⃣ Testing Content Creation...');
    const contentData = [
      {
        title: 'Introduction to Variables',
        type: 'text',
        content: 'Variables are containers for storing data values. In JavaScript, you can declare variables using var, let, or const keywords.',
        orderIndex: 1,
        duration: 15
      },
      {
        title: 'JavaScript Basics Video',
        type: 'video',
        videoUrl: 'https://www.youtube.com/watch?v=W6NZfCO5SIk',
        orderIndex: 2,
        duration: 30
      },
      {
        title: 'Practice Quiz',
        type: 'quiz',
        content: 'Test your knowledge of JavaScript variables and data types',
        orderIndex: 3,
        duration: 10
      }
    ];

    for (const content of contentData) {
      const createContentResponse = await axios.post(`${BASE_URL}/admin/modules/${moduleId}/content`, content, {
        headers: {
          'Authorization': 'Bearer dummy-token',
          'Content-Type': 'application/json'
        }
      });
      console.log('✅ Content Created:', createContentResponse.data.content.title);
    }

    // Test 5: Publish Course
    console.log('\n5️⃣ Testing Course Publishing...');
    const publishResponse = await axios.put(`${BASE_URL}/admin/courses/${courseId}`, {
      isPublished: true,
      publishDate: new Date()
    }, {
      headers: {
        'Authorization': 'Bearer dummy-token',
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Course Published:', publishResponse.data);

    // Test 6: Get All Courses (Admin)
    console.log('\n6️⃣ Testing Admin Course List...');
    const adminCoursesResponse = await axios.get(`${BASE_URL}/admin/courses`, {
      headers: {
        'Authorization': 'Bearer dummy-token'
      }
    });
    console.log('✅ Admin Courses Retrieved:', adminCoursesResponse.data.courses.length, 'courses');

    // Test 7: Get Published Courses (Student)
    console.log('\n7️⃣ Testing Student Course List...');
    const studentCoursesResponse = await axios.get(`${BASE_URL}/courses`);
    console.log('✅ Student Courses Retrieved:', studentCoursesResponse.data.courses.length, 'courses');

    // Test 8: Student Enrollment
    console.log('\n8️⃣ Testing Course Enrollment...');
    const enrollResponse = await axios.post(`${BASE_URL}/courses/${courseId}/enroll`, {}, {
      headers: {
        'Authorization': 'Bearer dummy-token'
      }
    });
    console.log('✅ Student Enrolled:', enrollResponse.data);

    // Test 9: Get Enrolled Courses
    console.log('\n9️⃣ Testing Enrolled Courses...');
    const enrolledCoursesResponse = await axios.get(`${BASE_URL}/my-courses`, {
      headers: {
        'Authorization': 'Bearer dummy-token'
      }
    });
    console.log('✅ Enrolled Courses Retrieved:', enrolledCoursesResponse.data.enrollments.length, 'enrollments');

    // Test 10: Mark Content Complete
    console.log('\n🔟 Testing Content Completion...');
    const enrollmentId = enrolledCoursesResponse.data.enrollments[0].id;
    const firstContentId = enrolledCoursesResponse.data.enrollments[0].course.modules[0].contents[0].id;
    
    const completeResponse = await axios.post(`${BASE_URL}/content/${firstContentId}/complete`, {
      enrollmentId: enrollmentId,
      timeSpent: 900, // 15 minutes
      notes: 'Completed the introduction to variables lesson'
    }, {
      headers: {
        'Authorization': 'Bearer dummy-token',
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Content Marked Complete:', completeResponse.data);

    // Test 11: Add Comment
    console.log('\n1️⃣1️⃣ Testing Comments...');
    const commentResponse = await axios.post(`${BASE_URL}/content/${firstContentId}/comments`, {
      comment: 'Great explanation of variables! Very clear and easy to understand.'
    }, {
      headers: {
        'Authorization': 'Bearer dummy-token',
        'Content-Type': 'application/json'
      }
    });
    console.log('✅ Comment Added:', commentResponse.data);

    // Test 12: Get Course Analytics
    console.log('\n1️⃣2️⃣ Testing Course Analytics...');
    const analyticsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/analytics`, {
      headers: {
        'Authorization': 'Bearer dummy-token'
      }
    });
    console.log('✅ Course Analytics:', analyticsResponse.data.analytics);

    console.log('\n🎉 All Course Management System Tests Passed!');
    console.log('\n📊 Test Summary:');
    console.log('✅ Course Creation: Working');
    console.log('✅ Module Management: Working');
    console.log('✅ Content Management: Working');
    console.log('✅ Course Publishing: Working');
    console.log('✅ Student Enrollment: Working');
    console.log('✅ Progress Tracking: Working');
    console.log('✅ Comments System: Working');
    console.log('✅ Analytics: Working');

  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
    console.error('URL:', error.config?.url);
  }
}

// Run tests
testCourseSystem();