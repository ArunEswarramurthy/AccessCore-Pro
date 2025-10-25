const mysql = require('mysql2/promise');
require('dotenv').config();

async function createNewDatabase() {
  const newDbName = 'mcq_platform_new';
  
  try {
    // Create connection without specifying database
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '12345',
      port: process.env.DB_PORT || 3306
    });

    console.log('✅ Connected to MySQL server');

    // Drop database if exists and create new one
    await connection.execute(`DROP DATABASE IF EXISTS ${newDbName}`);
    console.log(`🗑️ Dropped existing database: ${newDbName}`);

    await connection.execute(`CREATE DATABASE ${newDbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    console.log(`✅ Created new database: ${newDbName}`);

    // Close connection
    await connection.end();

    // Update .env file
    const fs = require('fs');
    const path = require('path');
    const envPath = path.join(__dirname, 'backend', '.env');
    
    let envContent = fs.readFileSync(envPath, 'utf8');
    envContent = envContent.replace(/DB_NAME=.*/, `DB_NAME=${newDbName}`);
    fs.writeFileSync(envPath, envContent);
    
    console.log(`✅ Updated .env file with new database name: ${newDbName}`);
    console.log('🎉 New database setup complete!');
    console.log('');
    console.log('Next steps:');
    console.log('1. cd backend');
    console.log('2. npm run init-db');
    console.log('3. npm run dev');

  } catch (error) {
    console.error('❌ Error creating database:', error.message);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  createNewDatabase();
}

module.exports = createNewDatabase;