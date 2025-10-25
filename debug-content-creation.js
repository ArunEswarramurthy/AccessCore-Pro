const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api';
const token = 'dummy-token';

async function debugContentCreation() {
  console.log('🔍 DEBUGGING CONTENT CREATION');
  console.log('=' .repeat(40));
  
  try {
    // First, let's create a simple course and module
    console.log('1. Creating test course...');
    const courseResponse = await axios.post(`${BASE_URL}/admin/courses`, {
      title: 'Debug Test Course',
      description: 'Testing content creation',
      category: 'Testing',
      difficulty: 'Beginner',
      language: 'English',
      estimatedDuration: 60
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!courseResponse.data.success) {
      console.error('❌ Failed to create course:', courseResponse.data.message);
      return;
    }
    
    const courseId = courseResponse.data.course.id;
    console.log('✅ Course created:', courseId);
    
    // Create a module
    console.log('2. Creating test module...');
    const moduleResponse = await axios.post(`${BASE_URL}/admin/courses/${courseId}/modules`, {
      title: 'Test Module',
      description: 'Testing module creation',
      orderIndex: 1
    }, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!moduleResponse.data.success) {
      console.error('❌ Failed to create module:', moduleResponse.data.message);
      return;
    }
    
    const moduleId = moduleResponse.data.module.id;
    console.log('✅ Module created:', moduleId);
    
    // Try different content types
    const contentTypes = [
      {
        title: 'Text Content Test',
        type: 'text',
        content: 'This is test text content',
        orderIndex: 1,
        duration: 10
      },
      {
        title: 'Video Content Test',
        type: 'video',
        videoUrl: 'https://www.youtube.com/watch?v=test',
        orderIndex: 2,
        duration: 15
      },
      {
        title: 'Quiz Content Test',
        type: 'quiz',
        content: 'This is a test quiz',
        orderIndex: 3,
        duration: 5
      },
      {
        title: 'Coding Content Test',
        type: 'coding',
        content: 'This is a coding challenge',
        orderIndex: 4,
        duration: 30
      }
    ];
    
    for (const contentData of contentTypes) {
      console.log(`3. Creating ${contentData.type} content...`);
      
      try {
        const contentResponse = await axios.post(`${BASE_URL}/admin/modules/${moduleId}/content`, contentData, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        
        if (contentResponse.data.success) {
          console.log(`✅ ${contentData.type} content created successfully`);
          console.log(`   Content ID: ${contentResponse.data.content.id}`);
        } else {
          console.log(`❌ ${contentData.type} content failed:`, contentResponse.data.message);
        }
      } catch (error) {
        console.log(`❌ ${contentData.type} content error:`, error.response?.data || error.message);
        
        // Let's try to see the actual error details
        if (error.response?.data) {
          console.log('   Full error response:', JSON.stringify(error.response.data, null, 2));
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Debug error:', error.response?.data || error.message);
  }
}

debugContentCreation().catch(console.error);