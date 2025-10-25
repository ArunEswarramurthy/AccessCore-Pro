const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PracticeSession = sequelize.define('PracticeSession', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    session_id: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    student_id: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    topic_name: {
      type: DataTypes.STRING(200),
      allowNull: false
    },
    session_type: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    status: {
      type: DataTypes.ENUM('active', 'completed', 'abandoned'),
      defaultValue: 'active'
    },
    started_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    completed_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    current_score: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    total_questions: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    }
  }, {
    tableName: 'practice_sessions',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  return PracticeSession;
};