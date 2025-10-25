const { DataTypes } = require('sequelize');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Add section_type to sections table
    await queryInterface.addColumn('sections', 'section_type', {
      type: DataTypes.ENUM('mcq', 'coding', 'frontend'),
      defaultValue: 'mcq',
      allowNull: false
    });

    // Create frontend_questions table
    await queryInterface.createTable('frontend_questions', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      section_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'sections',
          key: 'id'
        }
      },
      problem_statement: {
        type: DataTypes.TEXT,
        allowNull: false
      },
      reference_image: {
        type: DataTypes.STRING(500),
        allowNull: true
      },
      requirements: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      starter_html: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '<!DOCTYPE html>\n<html>\n<head>\n    <title>Your Project</title>\n</head>\n<body>\n    <h1>Start coding here...</h1>\n</body>\n</html>'
      },
      starter_css: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '/* Add your CSS styles here */\nbody {\n    font-family: Arial, sans-serif;\n    margin: 0;\n    padding: 20px;\n}'
      },
      starter_js: {
        type: DataTypes.TEXT,
        allowNull: true,
        defaultValue: '// Add your JavaScript code here\nconsole.log("Hello World!");'
      },
      marks: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 10
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Create frontend_submissions table
    await queryInterface.createTable('frontend_submissions', {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      student_id: {
        type: DataTypes.STRING(100),
        allowNull: false
      },
      question_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'frontend_questions',
          key: 'id'
        }
      },
      test_session_id: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      html_code: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      css_code: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      js_code: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      score: {
        type: DataTypes.INTEGER,
        allowNull: true
      },
      feedback: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      submitted_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      created_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      updated_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      }
    });

    // Add indexes
    await queryInterface.addIndex('frontend_submissions', ['student_id']);
    await queryInterface.addIndex('frontend_submissions', ['question_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('frontend_submissions');
    await queryInterface.dropTable('frontend_questions');
    await queryInterface.removeColumn('sections', 'section_type');
  }
};