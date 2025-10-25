const { Test, Section, FrontendQuestion } = require('./models');

const createFinalFrontendTest = async () => {
  try {
    console.log('=== CREATING FINAL FRONTEND TEST ===\n');
    
    const testId = 'FINAL_FRONTEND_TEST_' + Date.now();
    const today = new Date().toISOString().split('T')[0];
    
    // 1. Create Test
    const test = await Test.create({
      testId: testId,
      name: 'Complete Frontend Development Assessment',
      description: 'Comprehensive frontend development test with multiple challenges',
      instructions: 'Build responsive web components using HTML, CSS, and JavaScript. Pay attention to user experience and code quality.',
      status: 'scheduled',
      testDate: today,
      startTime: '00:00:00',
      windowTime: 1440,
      testDuration: 45
    });
    
    // 2. Create Frontend Section
    const section = await Section.create({
      testId: testId,
      name: 'Frontend Development Challenges',
      type: 'Frontend',
      duration: 45,
      instructions: 'Complete all frontend challenges within the time limit. Focus on responsive design and user interaction.'
    });
    
    // 3. Create Multiple Frontend Questions
    const questions = [
      {
        sectionId: section.id,
        problemStatement: 'Create a responsive navigation bar with dropdown menu functionality',
        requirements: '- Mobile-first responsive design\n- Smooth dropdown animations\n- Keyboard accessibility\n- Clean, modern styling',
        starterHtml: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Navigation Bar</title>
</head>
<body>
    <nav class="navbar">
        <div class="nav-brand">Logo</div>
        <ul class="nav-menu">
            <li><a href="#home">Home</a></li>
            <li class="dropdown">
                <a href="#services">Services</a>
                <ul class="dropdown-menu">
                    <li><a href="#web">Web Design</a></li>
                    <li><a href="#mobile">Mobile Apps</a></li>
                </ul>
            </li>
            <li><a href="#about">About</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
        <div class="hamburger">
            <span></span>
            <span></span>
            <span></span>
        </div>
    </nav>
</body>
</html>`,
        starterCss: `/* Navigation Styles */
.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: #fff;
    box-shadow: 0 2px 10px rgba(0,0,0,0.1);
}

.nav-brand {
    font-size: 1.5rem;
    font-weight: bold;
    color: #333;
}

.nav-menu {
    display: flex;
    list-style: none;
    margin: 0;
    padding: 0;
}

/* Add your responsive and dropdown styles here */`,
        starterJs: `// Navigation JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    
    // Add your navigation functionality here
});`,
        marks: 35
      },
      {
        sectionId: section.id,
        problemStatement: 'Build an interactive product card with image gallery and add-to-cart functionality',
        requirements: '- Image carousel with thumbnails\n- Quantity selector\n- Price calculation\n- Smooth animations\n- Shopping cart integration',
        starterHtml: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Product Card</title>
</head>
<body>
    <div class="product-card">
        <div class="product-images">
            <div class="main-image">
                <img src="https://via.placeholder.com/400x400" alt="Product" id="mainImg">
            </div>
            <div class="thumbnail-gallery">
                <img src="https://via.placeholder.com/80x80" alt="Thumb 1" class="thumb active">
                <img src="https://via.placeholder.com/80x80/ff0000" alt="Thumb 2" class="thumb">
                <img src="https://via.placeholder.com/80x80/00ff00" alt="Thumb 3" class="thumb">
            </div>
        </div>
        <div class="product-info">
            <h2>Premium Headphones</h2>
            <p class="price">$<span id="price">99.99</span></p>
            <div class="quantity-selector">
                <button id="decrease">-</button>
                <span id="quantity">1</span>
                <button id="increase">+</button>
            </div>
            <button class="add-to-cart">Add to Cart</button>
        </div>
    </div>
</body>
</html>`,
        starterCss: `.product-card {
    max-width: 600px;
    margin: 2rem auto;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 2rem;
    padding: 2rem;
    border: 1px solid #ddd;
    border-radius: 12px;
}

.main-image img {
    width: 100%;
    height: 300px;
    object-fit: cover;
    border-radius: 8px;
}

/* Add your product card styles here */`,
        starterJs: `// Product Card JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const thumbnails = document.querySelectorAll('.thumb');
    const mainImg = document.getElementById('mainImg');
    const quantityEl = document.getElementById('quantity');
    const priceEl = document.getElementById('price');
    
    let quantity = 1;
    const basePrice = 99.99;
    
    // Add your product card functionality here
});`,
        marks: 40
      },
      {
        sectionId: section.id,
        problemStatement: 'Create a contact form with real-time validation and smooth user feedback',
        requirements: '- Real-time field validation\n- Custom error messages\n- Success animation\n- Accessible form design\n- Email format validation',
        starterHtml: `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact Form</title>
</head>
<body>
    <div class="form-container">
        <h2>Get In Touch</h2>
        <form id="contactForm" novalidate>
            <div class="form-group">
                <label for="name">Full Name</label>
                <input type="text" id="name" name="name" required>
                <span class="error-message" id="nameError"></span>
            </div>
            
            <div class="form-group">
                <label for="email">Email Address</label>
                <input type="email" id="email" name="email" required>
                <span class="error-message" id="emailError"></span>
            </div>
            
            <div class="form-group">
                <label for="message">Message</label>
                <textarea id="message" name="message" rows="5" required></textarea>
                <span class="error-message" id="messageError"></span>
            </div>
            
            <button type="submit">Send Message</button>
        </form>
        
        <div class="success-message" id="successMessage">
            <h3>Thank you!</h3>
            <p>Your message has been sent successfully.</p>
        </div>
    </div>
</body>
</html>`,
        starterCss: `.form-container {
    max-width: 500px;
    margin: 2rem auto;
    padding: 2rem;
    background: #f9f9f9;
    border-radius: 12px;
}

.form-group {
    margin-bottom: 1.5rem;
}

label {
    display: block;
    margin-bottom: 0.5rem;
    font-weight: 600;
    color: #333;
}

input, textarea {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #ddd;
    border-radius: 6px;
    font-size: 1rem;
    transition: border-color 0.3s;
}

/* Add your form validation styles here */`,
        starterJs: `// Contact Form JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('contactForm');
    const nameField = document.getElementById('name');
    const emailField = document.getElementById('email');
    const messageField = document.getElementById('message');
    
    // Email validation regex
    const emailRegex = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
    
    // Add your form validation logic here
});`,
        marks: 25
      }
    ];
    
    // Create all questions
    for (const questionData of questions) {
      const question = await FrontendQuestion.create(questionData);
      console.log(`✅ Question created: ${question.id} (${question.marks} marks)`);
    }
    
    console.log('\n🎉 FINAL FRONTEND TEST CREATED SUCCESSFULLY!');
    console.log('📋 Test Details:');
    console.log(`   Test ID: ${testId}`);
    console.log(`   Section ID: ${section.id}`);
    console.log(`   Questions: ${questions.length}`);
    console.log(`   Total Marks: ${questions.reduce((sum, q) => sum + q.marks, 0)}`);
    console.log(`   Duration: 45 minutes`);
    console.log('\n🌐 Student Access URL:');
    console.log(`   http://localhost:8080/student/test/${testId}`);
    console.log('\n📝 Test Features:');
    console.log('   ✅ Responsive Navigation Bar (35 marks)');
    console.log('   ✅ Interactive Product Card (40 marks)');
    console.log('   ✅ Contact Form with Validation (25 marks)');
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    process.exit(0);
  }
};

createFinalFrontendTest();