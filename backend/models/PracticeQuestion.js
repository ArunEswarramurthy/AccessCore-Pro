const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PracticeQuestion = sequelize.define('PracticeQuestion', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    topicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'practice_topics',
        key: 'id'
      }
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    questionType: {
      type: DataTypes.ENUM('mcq', 'coding'),
      defaultValue: 'mcq'
    },
    options: {
      type: DataTypes.TEXT, // JSON string for MCQ options
      allowNull: true
    },
    correctAnswer: {
      type: DataTypes.STRING,
      allowNull: false
    },
    explanation: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard'),
      defaultValue: 'medium'
    },
    // For coding questions
    testCases: {
      type: DataTypes.TEXT, // JSON string
      allowNull: true
    },
    constraints: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'practice_questions',
    timestamps: true
  });

  PracticeQuestion.associate = (models) => {
    PracticeQuestion.belongsTo(models.PracticeTopic, {
      foreignKey: 'topicId',
      as: 'topic'
    });
  };

  return PracticeQuestion;
};