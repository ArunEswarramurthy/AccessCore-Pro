const { sequelize } = require('./backend/models');

async function fixCourseSchema() {
  try {
    console.log('🔧 Fixing course database schema...');

    // Drop existing tables in correct order (due to foreign keys)
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    
    await sequelize.query('DROP TABLE IF EXISTS course_comments');
    await sequelize.query('DROP TABLE IF EXISTS course_progress');
    await sequelize.query('DROP TABLE IF EXISTS course_contents');
    await sequelize.query('DROP TABLE IF EXISTS course_enrollments');
    await sequelize.query('DROP TABLE IF EXISTS course_modules');
    await sequelize.query('DROP TABLE IF EXISTS student_badges');
    await sequelize.query('DROP TABLE IF EXISTS badges');
    await sequelize.query('DROP TABLE IF EXISTS courses');
    
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');

    console.log('✅ Dropped existing tables');

    // Create courses table
    await sequelize.query(`
      CREATE TABLE courses (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(100),
        difficulty ENUM('Beginner', 'Intermediate', 'Advanced') DEFAULT 'Beginner',
        language VARCHAR(50) DEFAULT 'English',
        thumbnail VARCHAR(500),
        isPublished BOOLEAN DEFAULT FALSE,
        publishDate DATETIME,
        estimatedDuration INT,
        createdBy INT NOT NULL,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create course_modules table
    await sequelize.query(`
      CREATE TABLE course_modules (
        id INT AUTO_INCREMENT PRIMARY KEY,
        courseId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        orderIndex INT NOT NULL DEFAULT 0,
        isLocked BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE
      )
    `);

    // Create course_contents table
    await sequelize.query(`
      CREATE TABLE course_contents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        moduleId INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        type ENUM('video', 'document', 'text', 'quiz', 'test', 'audio', 'slideshow') NOT NULL,
        content TEXT,
        videoUrl VARCHAR(500),
        filePath VARCHAR(500),
        orderIndex INT NOT NULL DEFAULT 0,
        duration INT,
        testId INT,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (moduleId) REFERENCES course_modules(id) ON DELETE CASCADE
      )
    `);

    // Create course_enrollments table
    await sequelize.query(`
      CREATE TABLE course_enrollments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        courseId INT NOT NULL,
        studentId INT NOT NULL,
        enrolledAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        completedAt DATETIME,
        progress FLOAT DEFAULT 0.0,
        certificateIssued BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (courseId) REFERENCES courses(id) ON DELETE CASCADE,
        UNIQUE KEY unique_enrollment (courseId, studentId)
      )
    `);

    // Create course_progress table
    await sequelize.query(`
      CREATE TABLE course_progress (
        id INT AUTO_INCREMENT PRIMARY KEY,
        enrollmentId INT NOT NULL,
        contentId INT NOT NULL,
        completed BOOLEAN DEFAULT FALSE,
        completedAt DATETIME,
        timeSpent INT DEFAULT 0,
        notes TEXT,
        bookmarked BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (enrollmentId) REFERENCES course_enrollments(id) ON DELETE CASCADE,
        FOREIGN KEY (contentId) REFERENCES course_contents(id) ON DELETE CASCADE,
        UNIQUE KEY unique_progress (enrollmentId, contentId)
      )
    `);

    // Create course_comments table
    await sequelize.query(`
      CREATE TABLE course_comments (
        id INT AUTO_INCREMENT PRIMARY KEY,
        contentId INT NOT NULL,
        studentId INT NOT NULL,
        parentId INT,
        comment TEXT NOT NULL,
        isAdminReply BOOLEAN DEFAULT FALSE,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (contentId) REFERENCES course_contents(id) ON DELETE CASCADE,
        FOREIGN KEY (parentId) REFERENCES course_comments(id) ON DELETE CASCADE
      )
    `);

    // Create badges table
    await sequelize.query(`
      CREATE TABLE badges (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        icon VARCHAR(100),
        criteria JSON NOT NULL,
        points INT DEFAULT 0,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create student_badges table
    await sequelize.query(`
      CREATE TABLE student_badges (
        id INT AUTO_INCREMENT PRIMARY KEY,
        studentId INT NOT NULL,
        badgeId INT NOT NULL,
        earnedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (badgeId) REFERENCES badges(id) ON DELETE CASCADE,
        UNIQUE KEY unique_student_badge (studentId, badgeId)
      )
    `);

    console.log('✅ Created all course tables with correct schema');

    // Insert sample badges
    await sequelize.query(`
      INSERT INTO badges (name, description, icon, criteria, points) VALUES
      ('First Steps', 'Complete your first course', 'star', '{"type": "course_completion", "count": 1}', 10),
      ('Course Master', 'Complete 5 courses', 'trophy', '{"type": "course_completion", "count": 5}', 50),
      ('High Achiever', 'Score 90% or higher on 3 tests', 'award', '{"type": "test_score", "minScore": 90, "count": 3}', 30),
      ('Perfect Score', 'Get 100% on any test', 'target', '{"type": "test_score", "minScore": 100, "count": 1}', 25),
      ('Point Collector', 'Earn 100 total points', 'medal', '{"type": "total_points", "points": 100}', 20)
    `);

    console.log('✅ Sample badges inserted');
    console.log('✅ Course database schema fixed successfully!');

  } catch (error) {
    console.error('❌ Error fixing course schema:', error);
    throw error;
  }
}

module.exports = fixCourseSchema;

// Run if called directly
if (require.main === module) {
  fixCourseSchema()
    .then(() => {
      console.log('✅ Schema fix complete');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Schema fix failed:', error);
      process.exit(1);
    });
}