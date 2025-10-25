module.exports = (sequelize, DataTypes) => {
  const CourseContent = sequelize.define('CourseContent', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    moduleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'moduleId',
      references: {
        model: 'course_modules',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false
    },
    type: {
      type: DataTypes.ENUM('video', 'document', 'text', 'quiz', 'test', 'audio', 'slideshow', 'coding'),
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    videoUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    filePath: {
      type: DataTypes.STRING,
      allowNull: true
    },
    orderIndex: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'orderIndex'
    },
    duration: {
      type: DataTypes.INTEGER, // in minutes
      allowNull: true
    },
    testId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'testId'
    }
  }, {
    tableName: 'course_contents',
    timestamps: true,
    underscored: false
  });

  return CourseContent;
};