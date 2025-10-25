const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PracticeTopic = sequelize.define('PracticeTopic', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },

  }, {
    tableName: 'practice_topics',
    timestamps: true
  });

  PracticeTopic.associate = (models) => {
    PracticeTopic.hasMany(models.PracticeQuestion, {
      foreignKey: 'topicId',
      as: 'questions'
    });
  };

  return PracticeTopic;
};