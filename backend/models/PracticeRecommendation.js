const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PracticeRecommendation = sequelize.define('PracticeRecommendation', {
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
    recommendation_type: {
      type: DataTypes.ENUM('weak_area', 'unpracticed', 'popular', 'adaptive'),
      allowNull: false
    },
    priority: {
      type: DataTypes.ENUM('high', 'medium', 'low'),
      defaultValue: 'medium'
    },
    reason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    score_threshold: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'practice_recommendations',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  });

  PracticeRecommendation.associate = (models) => {
    PracticeRecommendation.belongsTo(models.Topic, {
      foreignKey: 'topic_id',
      as: 'topic'
    });
  };

  return PracticeRecommendation;
};