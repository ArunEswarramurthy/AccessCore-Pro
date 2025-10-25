const axios = require('axios');

async function testSystem() {
  console.log('🧪 Testing Complete Course Management System...\n');

  try {
    // Test 1: API Health
    console.log('1️⃣ Testing API Health...');
    const health = await axios.get('http://localhost:5000/api/health');
    console.log('✅ API Health:', health.data.status);

    // Test 2: Course Creation
    console.log('\n2️⃣ Testing Course Creation...');
    const courseData = {
      title: 'System Test Course',
      description: 'A course created by the system test',
      category: 'Testing',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 120
    };

    const createResponse = await axios.post('http://localhost:5000/api/admin/courses', courseData, {
      headers: { 'Authorization': 'Bearer dummy-token' }
    });
    console.log('✅ Course Created:', createResponse.data.course.title);
    const courseId = createResponse.data.course.id;

    // Test 3: Module Creation
    console.log('\n3️⃣ Testing Module Creation...');
    const moduleData = {
      title: 'Test Module',
      description: 'A test module',
      orderIndex: 1
    };

    const moduleResponse = await axios.post(`http://localhost:5000/api/admin/courses/${courseId}/modules`, moduleData, {
      headers: { 'Authorization': 'Bearer dummy-token' }
    });
    console.log('✅ Module Created:', moduleResponse.data.module.title);
    const moduleId = moduleResponse.data.module.id;

    // Test 4: Content Creation
    console.log('\n4️⃣ Testing Content Creation...');
    const contentData = {
      title: 'Test Content',
      type: 'text',
      content: 'This is test content',
      orderIndex: 1,
      duration: 15
    };

    const contentResponse = await axios.post(`http://localhost:5000/api/admin/modules/${moduleId}/content`, contentData, {
      headers: { 'Authorization': 'Bearer dummy-token' }
    });
    console.log('✅ Content Created:', contentResponse.data.content.title);

    // Test 5: Get Courses
    console.log('\n5️⃣ Testing Course Retrieval...');
    const coursesResponse = await axios.get('http://localhost:5000/api/courses');
    console.log('✅ Courses Retrieved:', coursesResponse.data.courses.length, 'courses');

    // Test 6: Student Enrollment
    console.log('\n6️⃣ Testing Student Enrollment...');
    const enrollResponse = await axios.post(`http://localhost:5000/api/courses/${courseId}/enroll`, {}, {
      headers: { 'Authorization': 'Bearer dummy-token' }
    });
    console.log('✅ Student Enrolled:', enrollResponse.data.success);

    // Test 7: Get Enrolled Courses
    console.log('\n7️⃣ Testing Enrolled Courses...');
    const enrolledResponse = await axios.get('http://localhost:5000/api/my-courses', {
      headers: { 'Authorization': 'Bearer dummy-token' }
    });
    console.log('✅ Enrolled Courses:', enrolledResponse.data.enrollments.length, 'enrollments');

    console.log('\n🎉 All Tests Passed! System is working correctly.');
    console.log('\n📱 Access Points:');
    console.log('🔧 Admin: http://localhost:8080/admin/courses');
    console.log('🎓 Student: http://localhost:8080/student/courses');

  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
    console.error('Status:', error.response?.status);
  }
}

testSystem();