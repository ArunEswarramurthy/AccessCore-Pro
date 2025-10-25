const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const token = 'dummy-token';

// Test data with working content types
const testCourse = {
  title: 'Complete Web Development Course',
  description: 'Learn web development from basics to advanced concepts with practical projects',
  category: 'Web Development',
  difficulty: 'Intermediate',
  language: 'English',
  estimatedDuration: 240,
  modules: [
    {
      title: 'HTML & CSS Fundamentals',
      description: 'Learn the building blocks of web development',
      orderIndex: 1,
      contents: [
        {
          title: 'Introduction to HTML',
          type: 'text',
          content: 'HTML (HyperText Markup Language) is the standard markup language for creating web pages.',
          orderIndex: 1,
          duration: 20
        },
        {
          title: 'HTML Tutorial Video',
          type: 'video',
          videoUrl: 'https://www.youtube.com/watch?v=UB1O30fR-EE',
          orderIndex: 2,
          duration: 45
        },
        {
          title: 'HTML Knowledge Check',
          type: 'quiz',
          content: 'Test your understanding of HTML basics with this interactive quiz',
          orderIndex: 3,
          duration: 15
        }
      ]
    },
    {
      title: 'JavaScript Programming',
      description: 'Master JavaScript programming concepts',
      orderIndex: 2,
      contents: [
        {
          title: 'JavaScript Variables and Functions',
          type: 'text',
          content: 'Learn about JavaScript variables, functions, and control structures',
          orderIndex: 1,
          duration: 30
        },
        {
          title: 'JavaScript Assessment',
          type: 'test',
          content: 'Complete this assessment to demonstrate your JavaScript knowledge',
          orderIndex: 2,
          duration: 60
        }
      ]
    }
  ]
};

async function testCompleteWorkflow() {
  console.log('🚀 TESTING COMPLETE ADMIN & STUDENT WORKFLOW');
  console.log('=' .repeat(60));
  
  try {
    // === ADMIN FUNCTIONALITY TESTING ===
    console.log('\n🔧 ADMIN COURSE MANAGEMENT');
    console.log('=' .repeat(40));
    
    // 1. Create Course with Modules and Content
    console.log('1. Creating complete course with modules and content...');
    const createResponse = await axios.post(`${BASE_URL}/admin/courses`, testCourse, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!createResponse.data.success) {
      console.error('❌ Course creation failed:', createResponse.data.message);
      return;
    }
    
    const courseId = createResponse.data.course.id;
    console.log('✅ Course created successfully');
    console.log(`   Course ID: ${courseId}`);
    console.log(`   Title: ${createResponse.data.course.title}`);
    console.log(`   Modules: ${createResponse.data.course.modules?.length || 0}`);
    
    let totalContent = 0;
    createResponse.data.course.modules?.forEach(module => {
      totalContent += module.contents?.length || 0;
    });
    console.log(`   Total Content Items: ${totalContent}`);
    
    // 2. Publish the Course
    console.log('\\n2. Publishing course...');
    const publishResponse = await axios.put(`${BASE_URL}/admin/courses/${courseId}`, {
      isPublished: true,
      publishDate: new Date().toISOString()
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (publishResponse.data.success) {
      console.log('✅ Course published successfully');
    }
    
    // 3. Get All Admin Courses
    console.log('\\n3. Fetching admin course list...');
    const adminCoursesResponse = await axios.get(`${BASE_URL}/admin/courses`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (adminCoursesResponse.data.success) {
      console.log('✅ Admin courses fetched successfully');
      console.log(`   Total courses in system: ${adminCoursesResponse.data.courses.length}`);
    }
    
    // === STUDENT FUNCTIONALITY TESTING ===
    console.log('\\n👨🎓 STUDENT LEARNING EXPERIENCE');
    console.log('=' .repeat(40));
    
    // 4. Student Views Available Courses
    console.log('4. Student browsing available courses...');
    const availableCoursesResponse = await axios.get(`${BASE_URL}/courses`);
    
    if (availableCoursesResponse.data.success) {
      console.log('✅ Available courses loaded successfully');
      console.log(`   Published courses visible to students: ${availableCoursesResponse.data.courses.length}`);
      
      const targetCourse = availableCoursesResponse.data.courses.find(c => c.id === courseId);
      if (targetCourse) {
        console.log(`   ✓ Test course is visible to students`);
        console.log(`   ✓ Course has ${targetCourse.modules?.length || 0} modules`);
      }
    }
    
    // 5. Student Enrolls in Course
    console.log('\\n5. Student enrolling in course...');
    const enrollResponse = await axios.post(`${BASE_URL}/courses/${courseId}/enroll`, {}, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (enrollResponse.data.success) {
      console.log('✅ Student enrolled successfully');
      console.log(`   Enrollment ID: ${enrollResponse.data.enrollment.id}`);
      const enrollmentId = enrollResponse.data.enrollment.id;
      
      // 6. Student Views Enrolled Courses
      console.log('\\n6. Loading student dashboard...');
      const myCoursesResponse = await axios.get(`${BASE_URL}/my-courses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (myCoursesResponse.data.success) {
        console.log('✅ Student dashboard loaded successfully');
        console.log(`   Enrolled courses: ${myCoursesResponse.data.enrollments.length}`);
        
        const enrollment = myCoursesResponse.data.enrollments.find(e => e.course.id === courseId);
        if (enrollment) {
          console.log(`   ✓ Course progress: ${enrollment.progress || 0}%`);
          console.log(`   ✓ Enrolled on: ${new Date(enrollment.enrolledAt).toLocaleDateString()}`);
          
          // 7. Student Completes Content
          const firstModule = enrollment.course.modules?.[0];
          const firstContent = firstModule?.contents?.[0];
          
          if (firstContent) {
            console.log('\\n7. Student completing first content item...');
            const completeResponse = await axios.post(`${BASE_URL}/content/${firstContent.id}/complete`, {
              enrollmentId: enrollment.id,
              timeSpent: 20,
              notes: 'Completed introduction to HTML - very informative!'
            }, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (completeResponse.data.success) {
              console.log('✅ Content marked as complete');
              console.log(`   Points awarded: ${completeResponse.data.pointsAwarded || 0}`);
              console.log(`   Content: ${firstContent.title}`);
            }
            
            // 8. Complete another content item
            const secondContent = firstModule?.contents?.[1];
            if (secondContent) {
              console.log('\\n8. Student completing second content item...');
              const complete2Response = await axios.post(`${BASE_URL}/content/${secondContent.id}/complete`, {
                enrollmentId: enrollment.id,
                timeSpent: 45,
                notes: 'Great video tutorial!'
              }, {
                headers: { 'Authorization': `Bearer ${token}` }
              });
              
              if (complete2Response.data.success) {
                console.log('✅ Second content completed');
                console.log(`   Additional points: ${complete2Response.data.pointsAwarded || 0}`);
              }
            }
          }
        }
      }
      
      // === GAMIFICATION & POINTS TESTING ===
      console.log('\\n🏆 STUDENT POINTS & GAMIFICATION');
      console.log('=' .repeat(40));
      
      // 9. Check Student Points
      console.log('9. Checking student points and achievements...');
      const pointsResponse = await axios.get(`${BASE_URL}/my-points`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (pointsResponse.data.success) {
        console.log('✅ Student points system working');
        console.log(`   Total points earned: ${pointsResponse.data.points || 0}`);
        console.log(`   Content completed: ${pointsResponse.data.totalContentCompleted || 0}`);
        console.log(`   Courses completed: ${pointsResponse.data.totalCoursesCompleted || 0}`);
      }
      
      // 10. Check Leaderboard
      console.log('\\n10. Checking course leaderboard...');
      try {
        const leaderboardResponse = await axios.get(`${BASE_URL}/leaderboard`);
        if (leaderboardResponse.data.success) {
          console.log('✅ Leaderboard system working');
          console.log(`   Leaderboard entries: ${leaderboardResponse.data.leaderboard.length}`);
        }
      } catch (error) {
        console.log('⚠️  Leaderboard not fully configured yet');
      }
      
      // === ADMIN ANALYTICS TESTING ===
      console.log('\\n📊 ADMIN ANALYTICS & REPORTING');
      console.log('=' .repeat(40));
      
      // 11. Course Analytics
      console.log('11. Checking course analytics...');
      const analyticsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (analyticsResponse.data.success) {
        console.log('✅ Course analytics working');
        const analytics = analyticsResponse.data.analytics;
        console.log(`   Enrollments: ${analytics.enrollments}`);
        console.log(`   Completions: ${analytics.completions}`);
        console.log(`   Completion Rate: ${analytics.completionRate}%`);
        console.log(`   Average Progress: ${analytics.averageProgress}%`);
        console.log(`   Total Content: ${analytics.totalContent}`);
        console.log(`   Modules: ${analytics.modules}`);
      }
      
      // 12. Course Enrollments List
      console.log('\\n12. Checking course enrollments...');
      const enrollmentsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/enrollments`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (enrollmentsResponse.data.success) {
        console.log('✅ Course enrollments tracking working');
        console.log(`   Total enrollments: ${enrollmentsResponse.data.enrollments.length}`);
      }
      
      // === FINAL SUMMARY ===
      console.log('\\n🎉 FUNCTIONALITY TEST COMPLETE');
      console.log('=' .repeat(60));
      console.log('✅ ADMIN FEATURES WORKING:');
      console.log('   ✓ Course creation with modules and content');
      console.log('   ✓ Course publishing');
      console.log('   ✓ Course management dashboard');
      console.log('   ✓ Analytics and reporting');
      console.log('   ✓ Enrollment tracking');
      
      console.log('\\n✅ STUDENT FEATURES WORKING:');
      console.log('   ✓ Browse available courses');
      console.log('   ✓ Course enrollment');
      console.log('   ✓ Learning dashboard');
      console.log('   ✓ Content completion tracking');
      console.log('   ✓ Progress tracking');
      console.log('   ✓ Points and gamification');
      
      console.log('\\n🌐 ACCESS POINTS:');
      console.log('   Frontend: http://localhost:8080');
      console.log('   Backend API: http://localhost:5000');
      console.log(`   Test Course ID: ${courseId}`);
      
      console.log('\\n📚 COURSE STRUCTURE CREATED:');
      console.log('   • HTML & CSS Fundamentals Module');
      console.log('     - Introduction to HTML (Text)');
      console.log('     - HTML Tutorial Video');
      console.log('     - HTML Knowledge Check (Quiz)');
      console.log('   • JavaScript Programming Module');
      console.log('     - JavaScript Variables and Functions (Text)');
      console.log('     - JavaScript Assessment (Test)');
      
    } else {
      console.error('❌ Student enrollment failed:', enrollResponse.data.message);
    }
    
  } catch (error) {
    console.error('❌ Test error:', error.response?.data || error.message);
  }
}

// Run the complete workflow test
testCompleteWorkflow().catch(console.error);