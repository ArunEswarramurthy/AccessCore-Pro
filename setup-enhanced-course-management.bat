@echo off
echo ========================================
echo   Enhanced Course Management Setup
echo ========================================
echo.

echo [1/6] Installing additional dependencies...
cd backend
call npm install --save multer sharp jimp
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

cd ../frontend
call npm install --save react-beautiful-dnd react-sortable-hoc
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

cd ..

echo [2/6] Setting up enhanced database schema...
cd backend
node -e "
const { Course, CourseModule, CourseContent, CourseEnrollment, CourseProgress, CourseComment, StudentPoints } = require('./models');

async function setupEnhancedSchema() {
  try {
    console.log('Syncing enhanced course models...');
    
    // Sync all models with alter: true to add new columns
    await Course.sync({ alter: true });
    await CourseModule.sync({ alter: true });
    await CourseContent.sync({ alter: true });
    await CourseEnrollment.sync({ alter: true });
    await CourseProgress.sync({ alter: true });
    await CourseComment.sync({ alter: true });
    await StudentPoints.sync({ alter: true });
    
    console.log('✅ Enhanced database schema setup complete');
    
    // Add some sample enhanced data
    const sampleCourse = await Course.findOrCreate({
      where: { title: 'Advanced Web Development' },
      defaults: {
        title: 'Advanced Web Development',
        description: 'Master modern web development with React, Node.js, and advanced techniques. This comprehensive course covers everything from basic concepts to advanced patterns.',
        category: 'Programming',
        difficulty: 'Advanced',
        language: 'English',
        estimatedDuration: 480,
        createdBy: 1,
        isPublished: true,
        publishDate: new Date()
      }
    });
    
    if (sampleCourse[1]) {
      console.log('✅ Sample advanced course created');
      
      // Add modules
      const module1 = await CourseModule.create({
        courseId: sampleCourse[0].id,
        title: 'React Advanced Patterns',
        description: 'Learn advanced React patterns including hooks, context, and performance optimization',
        orderIndex: 1
      });
      
      const module2 = await CourseModule.create({
        courseId: sampleCourse[0].id,
        title: 'Backend Architecture',
        description: 'Design scalable backend systems with Node.js and microservices',
        orderIndex: 2
      });
      
      // Add content to modules
      await CourseContent.create({
        moduleId: module1.id,
        title: 'React Hooks Deep Dive',
        type: 'video',
        content: 'Comprehensive guide to React hooks and custom hook patterns',
        videoUrl: 'https://www.youtube.com/watch?v=TNhaISOUy6Q',
        orderIndex: 1,
        duration: 45
      });
      
      await CourseContent.create({
        moduleId: module1.id,
        title: 'Performance Optimization',
        type: 'text',
        content: 'Learn how to optimize React applications for better performance using memoization, lazy loading, and code splitting techniques.',
        orderIndex: 2,
        duration: 30
      });
      
      await CourseContent.create({
        moduleId: module1.id,
        title: 'React Knowledge Test',
        type: 'test',
        content: 'Test your understanding of advanced React concepts',
        orderIndex: 3,
        duration: 20
      });
      
      await CourseContent.create({
        moduleId: module2.id,
        title: 'Node.js Architecture Patterns',
        type: 'video',
        content: 'Learn about different architectural patterns in Node.js',
        videoUrl: 'https://www.youtube.com/watch?v=BfnMKxKYWUc',
        orderIndex: 1,
        duration: 60
      });
      
      await CourseContent.create({
        moduleId: module2.id,
        title: 'API Design Best Practices',
        type: 'document',
        content: 'Comprehensive guide to designing RESTful APIs and GraphQL endpoints',
        orderIndex: 2,
        duration: 25
      });
      
      await CourseContent.create({
        moduleId: module2.id,
        title: 'Coding Challenge: Build a REST API',
        type: 'coding',
        content: 'Build a complete REST API with authentication, validation, and error handling',
        orderIndex: 3,
        duration: 90
      });
      
      console.log('✅ Sample course content created');
    }
    
    // Create additional sample courses
    const courses = [
      {
        title: 'Data Science Fundamentals',
        description: 'Learn the basics of data science including statistics, Python programming, and machine learning concepts.',
        category: 'Data Science',
        difficulty: 'Beginner',
        estimatedDuration: 360
      },
      {
        title: 'Mobile App Development with React Native',
        description: 'Build cross-platform mobile applications using React Native and modern development practices.',
        category: 'Mobile Development',
        difficulty: 'Intermediate',
        estimatedDuration: 420
      },
      {
        title: 'Cloud Computing with AWS',
        description: 'Master Amazon Web Services and learn to build scalable cloud applications.',
        category: 'Cloud Computing',
        difficulty: 'Advanced',
        estimatedDuration: 540
      },
      {
        title: 'UI/UX Design Principles',
        description: 'Learn the fundamentals of user interface and user experience design.',
        category: 'Design',
        difficulty: 'Beginner',
        estimatedDuration: 300
      }
    ];
    
    for (const courseData of courses) {
      const [course, created] = await Course.findOrCreate({
        where: { title: courseData.title },
        defaults: {
          ...courseData,
          language: 'English',
          createdBy: 1,
          isPublished: Math.random() > 0.3 // 70% chance of being published
        }
      });
      
      if (created) {
        console.log(`✅ Created course: ${courseData.title}`);
      }
    }
    
    console.log('🎉 Enhanced course management setup completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setupEnhancedSchema();
"

echo [3/6] Creating upload directories...
if not exist "uploads\courses" mkdir uploads\courses
if not exist "uploads\content" mkdir uploads\content
echo ✅ Upload directories created

echo [4/6] Setting up enhanced frontend components...
cd ../frontend/src/components
if not exist "course" mkdir course
echo ✅ Component directories created

echo [5/6] Updating environment configuration...
cd ../../backend
if not exist ".env" (
    copy .env.example .env
    echo ✅ Environment file created
) else (
    echo ✅ Environment file already exists
)

echo [6/6] Starting development servers...
echo.
echo ========================================
echo   Setup Complete! 
echo ========================================
echo.
echo The enhanced course management system is now ready!
echo.
echo New Features Added:
echo ✅ Enhanced admin course management interface
echo ✅ Improved student learning experience
echo ✅ Advanced filtering and search capabilities
echo ✅ Better content type handling
echo ✅ Course analytics and statistics
echo ✅ Drag-and-drop content organization
echo ✅ Enhanced progress tracking
echo ✅ Course duplication feature
echo ✅ Improved UI/UX design
echo.
echo To start the application:
echo 1. Backend: cd backend && npm run dev
echo 2. Frontend: cd frontend && npm run dev
echo.
echo Access URLs:
echo - Frontend: http://localhost:8080
echo - Backend API: http://localhost:5000
echo.
pause