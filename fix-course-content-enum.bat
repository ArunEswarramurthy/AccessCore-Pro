@echo off
echo Fixing course content enum to include coding type...

cd backend
node -e "
const migration = require('./migrations/update-content-type-enum.js');
const { sequelize } = require('./config/db');

async function runMigration() {
  try {
    console.log('Running migration to update content type enum...');
    await migration.up(null, null);
    console.log('✅ Migration completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigration();
"

echo Migration completed!
pause