module.exports = (sequelize, DataTypes) => {
  const CourseProgress = sequelize.define('CourseProgress', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    enrollmentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'enrollmentId',
      references: {
        model: 'course_enrollments',
        key: 'id'
      }
    },
    contentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'contentId',
      references: {
        model: 'course_contents',
        key: 'id'
      }
    },
    completed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    timeSpent: {
      type: DataTypes.INTEGER, // in seconds
      defaultValue: 0
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    bookmarked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    tableName: 'course_progress',
    timestamps: true,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['enrollmentId', 'contentId']
      }
    ]
  });

  return CourseProgress;
};