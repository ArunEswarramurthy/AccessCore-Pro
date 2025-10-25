const { sequelize } = require('./models');
const migration = require('./migrations/create-enhanced-practice-system');

async function runMigration() {
  try {
    console.log('🔄 Running enhanced practice system migration...');
    
    await migration.up(sequelize.getQueryInterface(), sequelize.constructor);
    
    console.log('✅ Enhanced practice system migration completed successfully!');
    console.log('📊 Created tables:');
    console.log('   - practice_topics');
    console.log('   - practice_questions');
    console.log('   - practice_results');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();