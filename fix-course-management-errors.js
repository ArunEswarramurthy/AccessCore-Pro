const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

// Database configuration
const sequelize = new Sequelize({
  dialect: 'mysql',
  host: 'localhost',
  username: 'root',
  password: '',
  database: 'test_platform',
  logging: console.log
});

async function fixCourseManagementErrors() {
  try {
    console.log('🔧 Fixing Course Management Database Errors...');
    
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Create courses table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        difficulty ENUM('Beginner', 'Intermediate', 'Advanced') DEFAULT 'Beginner',
        language VARCHAR(50) DEFAULT 'English',
        thumbnail VARCHAR(500),
        isPublished BOOLEAN DEFAULT FALSE,
        publishDate DATETIME NULL,
        estimatedDuration INT DEFAULT 0,
        createdBy INT NOT NULL DEFAULT 1,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Courses table created/verified');

    // Create course_modules table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS course_modules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        courseId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        orderIndex INT DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Course modules table created/verified');

    // Create course_contents table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS course_contents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        moduleId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        type ENUM('text', 'video', 'document', 'quiz', 'test', 'coding') NOT NULL,
        content TEXT,
        videoUrl VARCHAR(500),
        filePath VARCHAR(500),
        orderIndex INT DEFAULT 0,
        duration INT DEFAULT 0,
        testId INT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (moduleId) REFERENCES course_modules(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Course contents table created/verified');

    // Create course_enrollments table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS course_enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        courseId INT NOT NULL,
        studentId INT NOT NULL DEFAULT 1,
        progress DECIMAL(5,2) DEFAULT 0.00,
        enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        completedAt DATETIME NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE,
        UNIQUE KEY unique_enrollment (courseId, studentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Course enrollments table created/verified');

    // Create course_progress table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS course_progress (
        id INT AUTO_INCREMENT PRIMARY KEY,
        enrollmentId INT NOT NULL,
        contentId INT NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        completedAt DATETIME NULL,
        timeSpent INT DEFAULT 0,
        notes TEXT,
        bookmarked BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (enrollmentId) REFERENCES course_enrollments(id) ON DELETE CASCADE,
        FOREIGN KEY (contentId) REFERENCES course_contents(id) ON DELETE CASCADE,
        UNIQUE KEY unique_progress (enrollmentId, contentId)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Course progress table created/verified');

    // Create course_comments table if not exists
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS course_comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        contentId INT NOT NULL,
        studentId INT NOT NULL DEFAULT 1,
        comment TEXT NOT NULL,
        parentId INT NULL,
        isAdminReply BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (contentId) REFERENCES course_contents(id) ON DELETE CASCADE,
        FOREIGN KEY (parentId) REFERENCES course_comments(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);
    console.log('✅ Course comments table created/verified');

    // Add indexes for better performance
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_courses_published ON courses(isPublished);
    `);
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_modules_course ON course_modules(courseId, orderIndex);
    `);
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_contents_module ON course_contents(moduleId, orderIndex);
    `);
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_enrollments_student ON course_enrollments(studentId);
    `);
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_progress_enrollment ON course_progress(enrollmentId);
    `);
    console.log('✅ Database indexes created/verified');

    // Insert sample course if no courses exist
    const [courseCount] = await sequelize.query('SELECT COUNT(*) as count FROM courses');
    if (courseCount[0].count === 0) {
      console.log('📚 Creating sample course...');
      
      // Create sample course
      const [courseResult] = await sequelize.query(`
        INSERT INTO courses (title, description, category, difficulty, language, estimatedDuration, isPublished, createdBy)
        VALUES ('Introduction to Web Development', 'Learn the basics of HTML, CSS, and JavaScript', 'Programming', 'Beginner', 'English', 120, TRUE, 1)
      `);
      const courseId = courseResult.insertId;

      // Create sample module
      const [moduleResult] = await sequelize.query(`
        INSERT INTO course_modules (courseId, title, description, orderIndex)
        VALUES (${courseId}, 'Getting Started', 'Introduction to web development concepts', 1)
      `);
      const moduleId = moduleResult.insertId;

      // Create sample content
      await sequelize.query(`
        INSERT INTO course_contents (moduleId, title, type, content, orderIndex, duration)
        VALUES 
        (${moduleId}, 'Welcome to Web Development', 'text', 'Welcome to this comprehensive web development course. You will learn HTML, CSS, and JavaScript fundamentals.', 1, 10),
        (${moduleId}, 'Course Overview Video', 'video', 'Watch this overview video to understand what you will learn.', 2, 15),
        (${moduleId}, 'Knowledge Check', 'quiz', 'Test your understanding of basic web development concepts.', 3, 5)
      `);

      console.log('✅ Sample course created successfully');
    }

    console.log('\n🎉 Course Management Database Fixed Successfully!');
    console.log('\n📋 Summary:');
    console.log('- Fixed database schema and relationships');
    console.log('- Added proper validation and constraints');
    console.log('- Created necessary indexes for performance');
    console.log('- Added sample data if needed');
    console.log('\n🚀 You can now use the course management system!');

  } catch (error) {
    console.error('❌ Error fixing course management:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
}

// Run the fix
if (require.main === module) {
  fixCourseManagementErrors()
    .then(() => {
      console.log('\n✅ Course management errors fixed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('\n❌ Failed to fix course management errors:', error);
      process.exit(1);
    });
}

module.exports = { fixCourseManagementErrors };