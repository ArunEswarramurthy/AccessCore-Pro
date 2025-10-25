const mysql = require('mysql2/promise');
require('dotenv').config({ path: './backend/.env' });

async function fixPracticeSchema() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'test_platform'
    });

    console.log('Connected to database');

    // Fix practice_results table
    console.log('Fixing practice_results table...');
    
    // Check if percentage column exists
    try {
      await connection.execute(`
        ALTER TABLE practice_results 
        ADD COLUMN percentage INT NOT NULL DEFAULT 0 AFTER score
      `);
      console.log('✓ Added percentage column to practice_results');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ percentage column already exists in practice_results');
      } else {
        console.log('Error adding percentage column:', error.message);
      }
    }

    // Fix practice_topics table
    console.log('Fixing practice_topics table...');
    
    // Check if is_active column exists
    try {
      await connection.execute(`
        ALTER TABLE practice_topics 
        ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER description
      `);
      console.log('✓ Added is_active column to practice_topics');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ is_active column already exists in practice_topics');
      } else {
        console.log('Error adding is_active column:', error.message);
      }
    }

    // Check if created_by column exists
    try {
      await connection.execute(`
        ALTER TABLE practice_topics 
        ADD COLUMN created_by VARCHAR(255) AFTER is_active
      `);
      console.log('✓ Added created_by column to practice_topics');
    } catch (error) {
      if (error.code === 'ER_DUP_FIELDNAME') {
        console.log('✓ created_by column already exists in practice_topics');
      } else {
        console.log('Error adding created_by column:', error.message);
      }
    }

    // Verify the schema
    console.log('\nVerifying schema...');
    
    const [practiceResultsColumns] = await connection.execute(`
      SHOW COLUMNS FROM practice_results
    `);
    console.log('practice_results columns:', practiceResultsColumns.map(col => col.Field));

    const [practiceTopicsColumns] = await connection.execute(`
      SHOW COLUMNS FROM practice_topics
    `);
    console.log('practice_topics columns:', practiceTopicsColumns.map(col => col.Field));

    console.log('\n✅ Practice schema fix completed successfully!');

  } catch (error) {
    console.error('❌ Error fixing practice schema:', error);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

fixPracticeSchema();