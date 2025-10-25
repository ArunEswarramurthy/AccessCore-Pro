const fetch = require('node-fetch');

async function testAllContentTypes() {
  try {
    console.log('🧪 Testing all content types functionality...');
    
    const courseData = {
      title: 'Complete Content Types Test Course',
      description: 'Testing all content types: text, video, document, quiz, test, and coding',
      category: 'Testing',
      difficulty: 'Intermediate',
      language: 'English',
      estimatedDuration: 300,
      modules: [
        {
          title: 'Content Types Demo',
          description: 'Demonstration of all content types',
          orderIndex: 1,
          contents: [
            {
              title: 'Text Content Example',
              type: 'text',
              content: 'This is a comprehensive text content example. It includes detailed explanations, instructions, and learning material that students can read and understand.',
              videoUrl: '',
              orderIndex: 1,
              duration: 15
            },
            {
              title: 'Video Tutorial',
              type: 'video',
              content: '',
              videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
              orderIndex: 2,
              duration: 20
            },
            {
              title: 'Course Document',
              type: 'document',
              content: 'This document contains additional reading materials, PDFs, and supplementary resources for the course.',
              videoUrl: '',
              orderIndex: 3,
              duration: 10
            },
            {
              title: 'Knowledge Quiz',
              type: 'quiz',
              content: 'Test your understanding with this interactive quiz. Answer multiple choice questions to check your knowledge.',
              videoUrl: '',
              orderIndex: 4,
              duration: 25
            },
            {
              title: 'Final Assessment',
              type: 'test',
              content: 'Complete this formal assessment to demonstrate your mastery of the course material. This test affects your course progress.',
              videoUrl: '',
              orderIndex: 5,
              duration: 45
            },
            {
              title: 'Programming Challenge',
              type: 'coding',
              content: 'Solve this coding challenge to practice your programming skills. Write code to solve the given problem statement.',
              videoUrl: '',
              orderIndex: 6,
              duration: 60
            }
          ]
        }
      ]
    };

    console.log('📤 Creating course with all content types...');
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
      console.log(`📚 Course: ${result.course.title}`);
      console.log(`🆔 Course ID: ${result.course.id}`);
      
      const module = result.course.modules[0];
      console.log(`📖 Module: ${module.title}`);
      console.log(`📄 Content Items: ${module.contents.length}`);
      
      console.log('\n📋 Content Types Created:');
      module.contents.forEach((content, index) => {
        const icon = {
          'text': '📝',
          'video': '🎥',
          'document': '📄',
          'quiz': '🧠',
          'test': '🏆',
          'coding': '💻'
        }[content.type] || '❓';
        
        console.log(`  ${icon} ${content.title} (${content.type}) - ${content.duration}min`);
      });
      
      // Test publishing the course
      console.log('\n📢 Publishing course...');
      const publishResponse = await fetch(`http://localhost:5000/api/admin/courses/${result.course.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer dummy-token'
        },
        body: JSON.stringify({
          isPublished: true,
          publishDate: new Date().toISOString()
        })
      });
      
      if (publishResponse.ok) {
        console.log('✅ Course published successfully!');
        
        // Test student view
        console.log('\n👨‍🎓 Testing student course view...');
        const studentResponse = await fetch('http://localhost:5000/api/courses', {
          headers: {
            'Content-Type': 'application/json'
          }
        });
        
        if (studentResponse.ok) {
          const studentData = await studentResponse.json();
          const publishedCourse = studentData.courses.find(c => c.id === result.course.id);
          
          if (publishedCourse) {
            console.log('✅ Course visible to students!');
            console.log(`📚 Student sees: ${publishedCourse.title}`);
            console.log(`📖 Modules: ${publishedCourse.modules?.length || 0}`);
            console.log(`📄 Total content: ${publishedCourse.modules?.reduce((total, m) => total + (m.contents?.length || 0), 0) || 0}`);
          } else {
            console.log('❌ Course not visible to students');
          }
        }
      } else {
        console.log('❌ Failed to publish course');
      }
      
    } else {
      console.log('❌ Failed to create course:', result.message);
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAllContentTypes();