const axios = require('axios');

const API_BASE_URL = 'http://localhost:5000';

// Test data
const testData = {
  adminToken: 'admin-token-here', // You'll need to get this from login
  studentId: 'STUDENT123',
  testSessionId: 1
};

async function testFrontendFeature() {
  console.log('🧪 Testing Frontend Development Feature...\n');

  try {
    // Test 1: Create a frontend question
    console.log('📝 Test 1: Creating frontend question...');
    
    const questionData = {
      sectionId: 1,
      problemStatement: 'Create a responsive landing page with a header, hero section, and footer.',
      requirements: '- Use semantic HTML elements\n- Add CSS styling for responsive design\n- Include a navigation menu\n- Add hover effects on buttons',
      starterHtml: '<!DOCTYPE html>\n<html>\n<head>\n    <title>Landing Page</title>\n</head>\n<body>\n    <!-- Start coding here -->\n</body>\n</html>',
      starterCss: '/* Add your CSS styles here */\nbody {\n    margin: 0;\n    font-family: Arial, sans-serif;\n}',
      starterJs: '// Add JavaScript functionality here\nconsole.log("Page loaded");',
      marks: 20
    };

    const createResponse = await axios.post(`${API_BASE_URL}/api/frontend/create-question`, questionData, {
      headers: { Authorization: `Bearer ${testData.adminToken}` }
    });

    if (createResponse.data.success) {
      console.log('✅ Frontend question created successfully');
      console.log('   Question ID:', createResponse.data.question.id);
    } else {
      throw new Error('Failed to create question');
    }

    // Test 2: Get questions by section
    console.log('\n📋 Test 2: Fetching frontend questions...');
    
    const questionsResponse = await axios.get(`${API_BASE_URL}/api/frontend/questions/1`, {
      headers: { Authorization: `Bearer ${testData.adminToken}` }
    });

    if (questionsResponse.data.success) {
      console.log('✅ Questions fetched successfully');
      console.log('   Number of questions:', questionsResponse.data.questions.length);
    } else {
      throw new Error('Failed to fetch questions');
    }

    // Test 3: Submit student code
    console.log('\n💻 Test 3: Submitting student code...');
    
    const submissionData = {
      studentId: testData.studentId,
      questionId: createResponse.data.question.id,
      testSessionId: testData.testSessionId,
      htmlCode: `<!DOCTYPE html>
<html>
<head>
    <title>My Landing Page</title>
    <link rel="stylesheet" href="styles.css">
</head>
<body>
    <header>
        <nav>
            <ul>
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </nav>
    </header>
    <main>
        <section class="hero">
            <h1>Welcome to My Website</h1>
            <p>This is a responsive landing page</p>
            <button class="cta-button">Get Started</button>
        </section>
    </main>
    <footer>
        <p>&copy; 2024 My Website. All rights reserved.</p>
    </footer>
</body>
</html>`,
      cssCode: `body {
    margin: 0;
    font-family: Arial, sans-serif;
    line-height: 1.6;
}

header {
    background: #333;
    color: white;
    padding: 1rem 0;
}

nav ul {
    list-style: none;
    display: flex;
    justify-content: center;
    margin: 0;
    padding: 0;
}

nav li {
    margin: 0 1rem;
}

nav a {
    color: white;
    text-decoration: none;
}

nav a:hover {
    text-decoration: underline;
}

.hero {
    text-align: center;
    padding: 4rem 2rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}

.hero h1 {
    font-size: 3rem;
    margin-bottom: 1rem;
}

.cta-button {
    background: #ff6b6b;
    color: white;
    border: none;
    padding: 1rem 2rem;
    font-size: 1.2rem;
    border-radius: 5px;
    cursor: pointer;
    transition: background 0.3s;
}

.cta-button:hover {
    background: #ff5252;
}

footer {
    background: #333;
    color: white;
    text-align: center;
    padding: 2rem 0;
}

@media (max-width: 768px) {
    .hero h1 {
        font-size: 2rem;
    }
    
    nav ul {
        flex-direction: column;
    }
}`,
      jsCode: `// Add interactive functionality
document.addEventListener('DOMContentLoaded', function() {
    const ctaButton = document.querySelector('.cta-button');
    
    ctaButton.addEventListener('click', function() {
        alert('Welcome! Thanks for clicking the button!');
    });
    
    // Smooth scrolling for navigation links
    const navLinks = document.querySelectorAll('nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Navigation clicked:', this.textContent);
        });
    });
});`
    };

    const submitResponse = await axios.post(`${API_BASE_URL}/api/frontend/submit-code`, submissionData, {
      headers: { Authorization: `Bearer ${testData.adminToken}` }
    });

    if (submitResponse.data.success) {
      console.log('✅ Code submitted successfully');
      console.log('   Submission ID:', submitResponse.data.submission.id);
    } else {
      throw new Error('Failed to submit code');
    }

    // Test 4: Generate preview
    console.log('\n👁️ Test 4: Generating preview...');
    
    const previewResponse = await axios.post(`${API_BASE_URL}/api/frontend/preview`, {
      htmlCode: submissionData.htmlCode,
      cssCode: submissionData.cssCode,
      jsCode: submissionData.jsCode
    });

    if (previewResponse.data.success) {
      console.log('✅ Preview generated successfully');
      console.log('   Preview HTML length:', previewResponse.data.previewHtml.length, 'characters');
    } else {
      throw new Error('Failed to generate preview');
    }

    // Test 5: Get submission
    console.log('\n📄 Test 5: Fetching submission...');
    
    const getSubmissionResponse = await axios.get(`${API_BASE_URL}/api/frontend/submission/${submitResponse.data.submission.id}`, {
      headers: { Authorization: `Bearer ${testData.adminToken}` }
    });

    if (getSubmissionResponse.data.success) {
      console.log('✅ Submission fetched successfully');
      console.log('   Student ID:', getSubmissionResponse.data.submission.studentId);
      console.log('   HTML code length:', getSubmissionResponse.data.submission.htmlCode?.length || 0);
    } else {
      throw new Error('Failed to fetch submission');
    }

    console.log('\n🎉 All tests passed! Frontend Development feature is working correctly.');
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message);
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Data:', error.response.data);
    }
  }
}

// Helper function to get admin token (you'll need to implement login)
async function getAdminToken() {
  try {
    const loginResponse = await axios.post(`${API_BASE_URL}/api/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    
    return loginResponse.data.token;
  } catch (error) {
    console.log('⚠️ Could not get admin token. Please update testData.adminToken manually.');
    return null;
  }
}

// Run the test
if (require.main === module) {
  testFrontendFeature();
}

module.exports = { testFrontendFeature };