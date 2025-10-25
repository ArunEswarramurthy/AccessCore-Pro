module.exports = (sequelize, DataTypes) => {
  const PracticeResult = sequelize.define('PracticeResult', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'student_id'
    },
    topicId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'topic_id'
    },
    total_questions: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    score: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    time_taken: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: 0
    },
    answers: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    detailed_results: {
      type: DataTypes.TEXT,
      allowNull: true
    },

  }, {
    tableName: 'practice_results',
    timestamps: true
  });

  PracticeResult.associate = function(models) {
    PracticeResult.belongsTo(models.PracticeTopic, {
      foreignKey: 'topicId',
      as: 'practiceTopic'
    });
  };

  return PracticeResult;
};