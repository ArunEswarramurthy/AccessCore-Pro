const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    try {
      // Check if columns exist before adding
      const tableDescription = await queryInterface.describeTable('Tests');
      
      if (!tableDescription.displayResult) {
        await queryInterface.addColumn('Tests', 'displayResult', {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        });
        console.log('✅ Added displayResult column');
      } else {
        console.log('ℹ️ displayResult column already exists');
      }

      if (!tableDescription.resultsReleased) {
        await queryInterface.addColumn('Tests', 'resultsReleased', {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: false,
        });
        console.log('✅ Added resultsReleased column');
      } else {
        console.log('ℹ️ resultsReleased column already exists');
      }

      console.log('✅ Successfully added displayResult and resultsReleased columns to Tests table');
    } catch (error) {
      console.error('❌ Error adding columns to Tests table:', error);
      throw error;
    }
  },

  down: async (queryInterface, Sequelize) => {
    try {
      await queryInterface.removeColumn('Tests', 'displayResult');
      await queryInterface.removeColumn('Tests', 'resultsReleased');
      console.log('✅ Successfully removed displayResult and resultsReleased columns from Tests table');
    } catch (error) {
      console.error('❌ Error removing columns from Tests table:', error);
      throw error;
    }
  }
};