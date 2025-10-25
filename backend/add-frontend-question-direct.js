require('dotenv').config();
const { FrontendQuestion } = require('./models');

async function addFrontendQuestion() {
  try {
    console.log('🔧 Adding frontend question directly to database...');

    const question = await FrontendQuestion.create({
      sectionId: 280, // The section from your test
      problemStatement: 'Create a responsive navigation bar with dropdown menu and mobile hamburger functionality',
      requirements: 'Use flexbox for layout, include smooth animations, ensure mobile responsiveness',
      starterHtml: `<!DOCTYPE html>
<html>
<head>
    <title>Navigation Bar</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body>
    <nav class="navbar">
        <div class="nav-brand">Your Logo</div>
        <button class="menu-toggle">☰</button>
        <ul class="nav-menu">
            <li><a href="#home">Home</a></li>
            <li><a href="#about">About</a></li>
            <li><a href="#services">Services</a></li>
            <li><a href="#contact">Contact</a></li>
        </ul>
    </nav>
</body>
</html>`,
      starterCss: `/* Add your navigation styles here */
* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}

.navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    background: #333;
    color: white;
}

.nav-brand {
    font-size: 1.5rem;
    font-weight: bold;
}

.nav-menu {
    display: flex;
    list-style: none;
    gap: 2rem;
}

.nav-menu a {
    color: white;
    text-decoration: none;
    transition: color 0.3s;
}

.nav-menu a:hover {
    color: #007bff;
}

.menu-toggle {
    display: none;
    background: none;
    border: none;
    color: white;
    font-size: 1.5rem;
    cursor: pointer;
}

/* Add mobile responsiveness */
@media (max-width: 768px) {
    .menu-toggle {
        display: block;
    }
    
    .nav-menu {
        display: none;
        /* Add mobile menu styles */
    }
}`,
      starterJs: `// Add mobile menu functionality
document.addEventListener('DOMContentLoaded', function() {
    const menuToggle = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    console.log('Navigation bar loaded successfully!');
});`,
      marks: 25
    });

    console.log('✅ Frontend question created successfully!');
    console.log('📝 Question ID:', question.id);
    console.log('📝 Section ID:', question.sectionId);
    console.log('📝 Marks:', question.marks);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating frontend question:', error.message);
    process.exit(1);
  }
}

addFrontendQuestion();