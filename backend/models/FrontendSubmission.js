module.exports = (sequelize, DataTypes) => {
  const FrontendSubmission = sequelize.define('FrontendSubmission', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    studentId: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'student_id'
    },
    questionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'question_id'
    },
    testSessionId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'test_session_id'
    },
    htmlCode: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'html_code'
    },
    cssCode: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'css_code'
    },
    jsCode: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'js_code'
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    feedback: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'submitted_at',
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'frontend_submissions',
    underscored: true,
    timestamps: true
  });

  return FrontendSubmission;
};