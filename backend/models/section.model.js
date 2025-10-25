module.exports = (sequelize, DataTypes) => {
  const Section = sequelize.define("Section", {
    name: DataTypes.STRING,
    duration: DataTypes.INTEGER,
    type: DataTypes.STRING,
    correctMarks: DataTypes.INTEGER,
    instructions: DataTypes.TEXT,
    testId: {
      type: DataTypes.STRING, // 👈 Must match Test.testId type
      allowNull: false,
    },
    sectionType: {
      type: DataTypes.ENUM('mcq', 'coding', 'frontend'),
      field: 'section_type',
      defaultValue: 'mcq',
      allowNull: false
    }
  });

  return Section;
};
