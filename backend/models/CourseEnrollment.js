module.exports = (sequelize, DataTypes) => {
  const CourseEnrollment = sequelize.define('CourseEnrollment', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    courseId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'courseId',
      references: {
        model: 'courses',
        key: 'id'
      }
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'studentId'
    },
    enrolledAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    progress: {
      type: DataTypes.FLOAT,
      defaultValue: 0.0,
      validate: {
        min: 0,
        max: 100
      }
    },
    certificateIssued: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    }
  }, {
    tableName: 'course_enrollments',
    timestamps: true,
    underscored: false,
    indexes: [
      {
        unique: true,
        fields: ['courseId', 'studentId']
      }
    ]
  });

  return CourseEnrollment;
};