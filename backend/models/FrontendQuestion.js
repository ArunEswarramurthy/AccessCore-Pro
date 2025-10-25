module.exports = (sequelize, DataTypes) => {
  const FrontendQuestion = sequelize.define('FrontendQuestion', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    sectionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'section_id'
    },
    problemStatement: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'problem_statement'
    },
    referenceImage: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'reference_image'
    },
    requirements: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    starterHtml: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'starter_html',
      defaultValue: '<!DOCTYPE html>\n<html>\n<head>\n    <title>Your Project</title>\n</head>\n<body>\n    <h1>Start coding here...</h1>\n</body>\n</html>'
    },
    starterCss: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'starter_css',
      defaultValue: '/* Add your CSS styles here */\nbody {\n    font-family: Arial, sans-serif;\n    margin: 0;\n    padding: 20px;\n}'
    },
    starterJs: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'starter_js',
      defaultValue: '// Add your JavaScript code here\nconsole.log("Hello World!");'
    },
    marks: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 10
    }
  }, {
    tableName: 'frontend_questions',
    underscored: true,
    timestamps: true
  });

  return FrontendQuestion;
};