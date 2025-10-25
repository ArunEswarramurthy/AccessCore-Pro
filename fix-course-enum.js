const mysql = require('mysql2/promise');

async function fixEnum() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'test_platform'
    });

    console.log('Updating course_contents enum to include coding...');
    
    await connection.execute(`
      ALTER TABLE course_contents 
      MODIFY COLUMN type ENUM('video', 'document', 'text', 'quiz', 'test', 'audio', 'slideshow', 'coding') NOT NULL;
    `);
    
    console.log('✅ Successfully updated enum!');
    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

fixEnum();