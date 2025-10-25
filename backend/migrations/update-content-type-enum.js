const { QueryInterface, DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Update the enum type to include 'coding'
      await queryInterface.sequelize.query(`
        ALTER TABLE course_contents 
        MODIFY COLUMN type ENUM('video', 'document', 'text', 'quiz', 'test', 'audio', 'slideshow', 'coding') NOT NULL;
      `);
      
      console.log('✅ Updated course_contents type enum to include coding');
    } catch (error) {
      console.error('❌ Error updating enum:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      // Revert back to original enum
      await queryInterface.sequelize.query(`
        ALTER TABLE course_contents 
        MODIFY COLUMN type ENUM('video', 'document', 'text', 'quiz', 'test', 'audio', 'slideshow') NOT NULL;
      `);
      
      console.log('✅ Reverted course_contents type enum');
    } catch (error) {
      console.error('❌ Error reverting enum:', error);
      throw error;
    }
  }
};