const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PracticeAnalytics = sequelize.define('PracticeAnalytics', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    student_id: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    topic_id: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    session_type: {
      type: DataTypes.ENUM('quick_review', 'weak_areas', 'comprehensive', 'timed_challenge', 'ai_generated'),
      allowNull: false
    },
    questions_attempted: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    correct_answers: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    time_spent: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      comment: 'Time in seconds'
    },
    difficulty_level: {
      type: DataTypes.ENUM('Easy', 'Medium', 'Hard'),
      defaultValue: 'Medium'
    },
    completion_status: {
      type: DataTypes.ENUM('completed', 'abandoned', 'timeout'),
      defaultValue: 'completed'
    }
  }, {
    tableName: 'practice_analytics',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  PracticeAnalytics.associate = (models) => {
    PracticeAnalytics.belongsTo(models.Topic, {
      foreignKey: 'topic_id',
      as: 'topic'
    });
  };

  return PracticeAnalytics;
};