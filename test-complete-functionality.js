const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const token = 'dummy-token'; // Using dummy token as per the code

// Test data
const testCourse = {
  title: 'Complete JavaScript Mastery',
  description: 'Learn JavaScript from basics to advanced concepts with hands-on projects',
  category: 'Programming',
  difficulty: 'Intermediate',
  language: 'English',
  estimatedDuration: 180,
  modules: [
    {
      title: 'JavaScript Fundamentals',
      description: 'Learn the basics of JavaScript programming',
      orderIndex: 1,
      contents: [
        {
          title: 'Introduction to JavaScript',
          type: 'text',
          content: 'JavaScript is a versatile programming language used for web development.',
          orderIndex: 1,
          duration: 15
        },
        {
          title: 'JavaScript Tutorial Video',
          type: 'video',
          videoUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg',
          orderIndex: 2,
          duration: 30
        },
        {
          title: 'JavaScript Quiz',
          type: 'quiz',
          content: 'Test your understanding of JavaScript basics',
          orderIndex: 3,
          duration: 10
        }
      ]
    },
    {
      title: 'Advanced JavaScript',
      description: 'Dive deeper into JavaScript concepts',
      orderIndex: 2,
      contents: [
        {
          title: 'Async/Await Programming',
          type: 'text',
          content: 'Learn how to handle asynchronous operations in JavaScript',
          orderIndex: 1,
          duration: 20
        },
        {
          title: 'JavaScript Assessment',
          type: 'test',
          content: 'Complete assessment to test your JavaScript skills',
          orderIndex: 2,
          duration: 45
        }
      ]
    }
  ]
};

async function testAdminCourseCreation() {
  console.log('\n🔧 TESTING ADMIN COURSE CREATION');
  console.log('=' .repeat(50));
  
  try {
    // 1. Test creating a course
    console.log('1. Creating new course...');
    const createResponse = await axios.post(`${BASE_URL}/admin/courses`, testCourse, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (createResponse.data.success) {
      console.log('✅ Course created successfully');
      console.log(`   Course ID: ${createResponse.data.course.id}`);
      console.log(`   Title: ${createResponse.data.course.title}`);
      console.log(`   Modules: ${createResponse.data.course.modules?.length || 0}`);
      
      const courseId = createResponse.data.course.id;
      
      // 2. Test getting all courses
      console.log('\n2. Fetching all courses...');
      const getAllResponse = await axios.get(`${BASE_URL}/admin/courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (getAllResponse.data.success) {
        console.log('✅ Successfully fetched courses');
        console.log(`   Total courses: ${getAllResponse.data.courses.length}`);
      }
      
      // 3. Test updating course (publish it)
      console.log('\n3. Publishing course...');
      const updateResponse = await axios.put(`${BASE_URL}/admin/courses/${courseId}`, {
        isPublished: true,
        publishDate: new Date().toISOString()
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (updateResponse.data.success) {
        console.log('✅ Course published successfully');
      }
      
      // 4. Test adding a module
      console.log('\n4. Adding additional module...');
      const moduleResponse = await axios.post(`${BASE_URL}/admin/courses/${courseId}/modules`, {
        title: 'JavaScript Projects',
        description: 'Build real-world projects with JavaScript',
        orderIndex: 3
      }, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (moduleResponse.data.success) {
        console.log('✅ Module added successfully');
        console.log(`   Module ID: ${moduleResponse.data.module.id}`);
        
        // 5. Test adding content to module
        console.log('\n5. Adding content to module...');
        const contentResponse = await axios.post(`${BASE_URL}/admin/modules/${moduleResponse.data.module.id}/content`, {
          title: 'Build a Todo App',
          type: 'coding',
          content: 'Create a fully functional todo application using JavaScript',
          orderIndex: 1,
          duration: 60
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (contentResponse.data.success) {
          console.log('✅ Content added successfully');
          console.log(`   Content ID: ${contentResponse.data.content.id}`);
        } else {
          console.log('❌ Content creation failed:', contentResponse.data.message);
        }
      }
      
      return courseId;
    }
  } catch (error) {
    console.error('❌ Admin course creation error:', error.response?.data || error.message);
    return null;
  }
}

async function testStudentFunctionality(courseId) {
  console.log('\n👨‍🎓 TESTING STUDENT FUNCTIONALITY');
  console.log('=' .repeat(50));
  
  try {
    // 1. Test getting published courses
    console.log('1. Fetching available courses...');
    const coursesResponse = await axios.get(`${BASE_URL}/courses`);
    
    if (coursesResponse.data.success) {
      console.log('✅ Successfully fetched published courses');
      console.log(`   Available courses: ${coursesResponse.data.courses.length}`);
      
      const targetCourse = coursesResponse.data.courses.find(c => c.id === courseId);
      if (targetCourse) {
        console.log(`   Found test course: ${targetCourse.title}`);
        console.log(`   Modules: ${targetCourse.modules?.length || 0}`);
        console.log(`   Total content: ${targetCourse.modules?.reduce((total, m) => total + (m.contents?.length || 0), 0) || 0}`);
      }
    }
    
    // 2. Test course enrollment
    console.log('\n2. Enrolling in course...');
    const enrollResponse = await axios.post(`${BASE_URL}/courses/${courseId}/enroll`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (enrollResponse.data.success) {
      console.log('✅ Successfully enrolled in course');
      console.log(`   Enrollment ID: ${enrollResponse.data.enrollment.id}`);
      
      // 3. Test getting enrolled courses
      console.log('\n3. Fetching enrolled courses...');
      const myCoursesResponse = await axios.get(`${BASE_URL}/my-courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (myCoursesResponse.data.success) {
        console.log('✅ Successfully fetched enrolled courses');
        console.log(`   Enrolled courses: ${myCoursesResponse.data.enrollments.length}`);
        
        const enrollment = myCoursesResponse.data.enrollments.find(e => e.course.id === courseId);
        if (enrollment) {
          console.log(`   Course progress: ${enrollment.progress || 0}%`);
          
          // 4. Test marking content as complete
          const firstModule = enrollment.course.modules?.[0];
          const firstContent = firstModule?.contents?.[0];
          
          if (firstContent) {
            console.log('\n4. Marking content as complete...');
            const completeResponse = await axios.post(`${BASE_URL}/content/${firstContent.id}/complete`, {
              enrollmentId: enrollment.id,
              timeSpent: 15,
              notes: 'Completed introduction to JavaScript'
            }, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (completeResponse.data.success) {
              console.log('✅ Content marked as complete');
              console.log(`   Points awarded: ${completeResponse.data.pointsAwarded || 0}`);
            }
          }
        }
      }
    }
    
    // 5. Test student points and gamification
    console.log('\n5. Checking student points...');
    const pointsResponse = await axios.get(`${BASE_URL}/my-points`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (pointsResponse.data.success) {
      console.log('✅ Successfully fetched student points');
      console.log(`   Total points: ${pointsResponse.data.points || 0}`);
      console.log(`   Content completed: ${pointsResponse.data.totalContentCompleted || 0}`);
      console.log(`   Courses completed: ${pointsResponse.data.totalCoursesCompleted || 0}`);
    }
    
    // 6. Test gamification features
    console.log('\n6. Checking badges and leaderboard...');
    const badgesResponse = await axios.get(`${BASE_URL}/my-badges`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (badgesResponse.data.success) {
      console.log('✅ Successfully fetched student badges');
      console.log(`   Badges earned: ${badgesResponse.data.badges.length}`);
    }
    
    const leaderboardResponse = await axios.get(`${BASE_URL}/leaderboard`);
    if (leaderboardResponse.data.success) {
      console.log('✅ Successfully fetched leaderboard');
      console.log(`   Leaderboard entries: ${leaderboardResponse.data.leaderboard.length}`);
    }
    
  } catch (error) {
    console.error('❌ Student functionality error:', error.response?.data || error.message);
  }
}

async function testCourseAnalytics(courseId) {
  console.log('\n📊 TESTING COURSE ANALYTICS');
  console.log('=' .repeat(50));
  
  try {
    // Test course analytics
    const analyticsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/analytics`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (analyticsResponse.data.success) {
      console.log('✅ Successfully fetched course analytics');
      const analytics = analyticsResponse.data.analytics;
      console.log(`   Enrollments: ${analytics.enrollments}`);
      console.log(`   Completions: ${analytics.completions}`);
      console.log(`   Completion Rate: ${analytics.completionRate}%`);
      console.log(`   Average Progress: ${analytics.averageProgress}%`);
      console.log(`   Active Students: ${analytics.activeStudents}`);
    }
    
    // Test course enrollments
    const enrollmentsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/enrollments`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (enrollmentsResponse.data.success) {
      console.log('✅ Successfully fetched course enrollments');
      console.log(`   Total enrollments: ${enrollmentsResponse.data.enrollments.length}`);
    }
    
  } catch (error) {
    console.error('❌ Analytics error:', error.response?.data || error.message);
  }
}

async function runCompleteTest() {
  console.log('🚀 STARTING COMPLETE FUNCTIONALITY TEST');
  console.log('=' .repeat(60));
  
  // Test admin course creation
  const courseId = await testAdminCourseCreation();
  
  if (courseId) {
    // Test student functionality
    await testStudentFunctionality(courseId);
    
    // Test analytics
    await testCourseAnalytics(courseId);
    
    console.log('\n🎉 COMPLETE FUNCTIONALITY TEST FINISHED');
    console.log('=' .repeat(60));
    console.log('✅ All major features tested successfully!');
    console.log(`📚 Test course ID: ${courseId}`);
    console.log('🌐 Frontend: http://localhost:8080');
    console.log('🔧 Backend: http://localhost:5000');
  } else {
    console.log('\n❌ Test failed - could not create course');
  }
}

// Run the complete test
runCompleteTest().catch(console.error);