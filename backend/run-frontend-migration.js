const { sequelize } = require('./models');
const migration = require('./migrations/add-frontend-development-tables');

async function runMigration() {
  try {
    console.log('🔄 Running frontend development migration...');
    
    // Run the migration
    await migration.up(sequelize.getQueryInterface(), sequelize.constructor);
    
    console.log('✅ Frontend development migration completed successfully!');
    console.log('📋 Added:');
    console.log('   - section_type column to sections table');
    console.log('   - frontend_questions table');
    console.log('   - frontend_submissions table');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();