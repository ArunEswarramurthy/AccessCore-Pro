@echo off
echo Running Display Result Migration...
cd backend
node -e "
const { sequelize } = require('./models');
const migration = require('./migrations/add-display-result-fields.js');

async function runMigration() {
  try {
    console.log('🔄 Starting migration...');
    await migration.up(sequelize.getQueryInterface(), sequelize.constructor);
    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
"
pause