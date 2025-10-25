const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const StudentAchievement = sequelize.define('StudentAchievement', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    student_id: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    achievement_id: {
      type: DataTypes.STRING(50),
      allowNull: false
    },
    achievement_name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    achievement_description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    achievement_icon: {
      type: DataTypes.STRING(10),
      allowNull: true
    },
    unlocked_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'student_achievements',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: false
  });

  return StudentAchievement;
};