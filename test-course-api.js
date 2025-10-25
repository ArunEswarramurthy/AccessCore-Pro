const http = require('http');

function testAPI(path, method = 'GET', data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dummy-token'
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(body);
          resolve({ status: res.statusCode, data: result });
        } catch (e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (err) => reject(err));
    
    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function testCourseManagement() {
  console.log('🧪 Testing Course Management API...\n');

  try {
    // Test 1: Get all courses (admin)
    console.log('1. Testing admin courses endpoint...');
    const adminCourses = await testAPI('/api/admin/courses');
    console.log(`   Status: ${adminCourses.status}`);
    console.log(`   Courses found: ${adminCourses.data.courses?.length || 0}`);

    // Test 2: Get published courses (student)
    console.log('\n2. Testing student courses endpoint...');
    const studentCourses = await testAPI('/api/courses');
    console.log(`   Status: ${studentCourses.status}`);
    console.log(`   Published courses: ${studentCourses.data.courses?.length || 0}`);

    // Test 3: Create a new course
    console.log('\n3. Testing course creation...');
    const newCourse = {
      title: 'Test Course',
      description: 'This is a test course for validation',
      category: 'Testing',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 60
    };
    const createResult = await testAPI('/api/admin/courses', 'POST', newCourse);
    console.log(`   Status: ${createResult.status}`);
    console.log(`   Success: ${createResult.data.success}`);

    if (createResult.data.success) {
      const courseId = createResult.data.course.id;
      console.log(`   Created course ID: ${courseId}`);

      // Test 4: Add module to course
      console.log('\n4. Testing module creation...');
      const newModule = {
        title: 'Test Module',
        description: 'This is a test module',
        orderIndex: 1
      };
      const moduleResult = await testAPI(`/api/admin/courses/${courseId}/modules`, 'POST', newModule);
      console.log(`   Status: ${moduleResult.status}`);
      console.log(`   Success: ${moduleResult.data.success}`);

      if (moduleResult.data.success) {
        const moduleId = moduleResult.data.module.id;
        console.log(`   Created module ID: ${moduleId}`);

        // Test 5: Add content to module
        console.log('\n5. Testing content creation...');
        const newContent = {
          title: 'Test Content',
          type: 'text',
          content: 'This is test content for the module',
          orderIndex: 1,
          duration: 10
        };
        const contentResult = await testAPI(`/api/admin/modules/${moduleId}/content`, 'POST', newContent);
        console.log(`   Status: ${contentResult.status}`);
        console.log(`   Success: ${contentResult.data.success}`);

        // Test 6: Publish course
        console.log('\n6. Testing course publish...');
        const publishData = { isPublished: true, publishDate: new Date().toISOString() };
        const publishResult = await testAPI(`/api/admin/courses/${courseId}`, 'PUT', publishData);
        console.log(`   Status: ${publishResult.status}`);
        console.log(`   Success: ${publishResult.data.success}`);
      }
    }

    console.log('\n✅ Course Management API Tests Completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on port 5000');
  }
}

testCourseManagement();