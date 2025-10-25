const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const token = 'dummy-token';

async function finalVerification() {
  console.log('🔍 FINAL SYSTEM VERIFICATION');
  console.log('=' .repeat(50));
  
  const results = {
    adminCourseCreation: false,
    studentEnrollment: false,
    contentCompletion: false,
    pointsSystem: false,
    leaderboard: false,
    analytics: false
  };
  
  try {
    // 1. Test Admin Course Creation
    console.log('1. Testing admin course creation...');
    const courseResponse = await axios.post(`${BASE_URL}/admin/courses`, {
      title: 'Final Verification Course',
      description: 'Testing complete system functionality',
      category: 'Testing',
      difficulty: 'Beginner',
      estimatedDuration: 30
    }, {
      headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    });
    
    if (courseResponse.data.success) {
      console.log('✅ Admin course creation: WORKING');
      results.adminCourseCreation = true;
      
      const courseId = courseResponse.data.course.id;
      
      // Publish course
      await axios.put(`${BASE_URL}/admin/courses/${courseId}`, {
        isPublished: true
      }, {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
      });
      
      // 2. Test Student Enrollment
      console.log('2. Testing student enrollment...');
      const enrollResponse = await axios.post(`${BASE_URL}/courses/${courseId}/enroll`, {}, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (enrollResponse.data.success) {
        console.log('✅ Student enrollment: WORKING');
        results.studentEnrollment = true;
        
        // 3. Test Points System
        console.log('3. Testing points system...');
        const pointsResponse = await axios.get(`${BASE_URL}/my-points`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (pointsResponse.data.success) {
          console.log('✅ Points system: WORKING');
          results.pointsSystem = true;
        }
      }
      
      // 4. Test Analytics
      console.log('4. Testing analytics...');
      const analyticsResponse = await axios.get(`${BASE_URL}/admin/courses/${courseId}/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (analyticsResponse.data.success) {
        console.log('✅ Analytics: WORKING');
        results.analytics = true;
      }
    }
    
    // 5. Test Leaderboard
    console.log('5. Testing leaderboard...');
    const leaderboardResponse = await axios.get(`${BASE_URL}/leaderboard`);
    
    if (leaderboardResponse.data.success) {
      console.log('✅ Leaderboard: WORKING');
      results.leaderboard = true;
    }
    
    // Final Summary
    console.log('\n🎯 FINAL VERIFICATION RESULTS');
    console.log('=' .repeat(50));
    
    const workingFeatures = Object.values(results).filter(Boolean).length;
    const totalFeatures = Object.keys(results).length;
    
    Object.entries(results).forEach(([feature, working]) => {
      const status = working ? '✅ WORKING' : '❌ FAILED';
      const featureName = feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      console.log(`   ${featureName}: ${status}`);
    });
    
    console.log(`\n📊 SYSTEM STATUS: ${workingFeatures}/${totalFeatures} features working`);
    
    if (workingFeatures === totalFeatures) {
      console.log('🎉 ALL SYSTEMS OPERATIONAL!');
      console.log('\n🌐 Access Points:');
      console.log('   Frontend: http://localhost:8080');
      console.log('   Backend: http://localhost:5000');
      console.log('\n✅ The MCQ Platform is fully functional!');
    } else {
      console.log('⚠️  Some features need attention');
    }
    
  } catch (error) {
    console.error('❌ Verification error:', error.response?.data || error.message);
  }
}

finalVerification();