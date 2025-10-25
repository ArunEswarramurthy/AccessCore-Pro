module.exports = (sequelize, DataTypes) => {
  const StudentBadge = sequelize.define('StudentBadge', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    studentId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'student_id'
    },
    badgeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'badge_id',
      references: {
        model: 'badges',
        key: 'id'
      }
    },
    earnedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }
  }, {
    tableName: 'student_badges',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['student_id', 'badge_id']
      }
    ]
  });

  return StudentBadge;
};