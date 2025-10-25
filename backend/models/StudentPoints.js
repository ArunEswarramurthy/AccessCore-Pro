module.exports = (sequelize, DataTypes) => {
  const StudentPoints = sequelize.define('StudentPoints', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'studentId'
    },
    points: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    totalContentCompleted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'totalContentCompleted'
    },
    totalModulesCompleted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'totalModulesCompleted'
    },
    totalCoursesCompleted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
      field: 'totalCoursesCompleted'
    }
  }, {
    tableName: 'student_points',
    timestamps: true,
    underscored: false
  });

  return StudentPoints;
};