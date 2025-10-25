const { StudentPoints, User, LicensedUser } = require('../models');

// Get Course Leaderboard
const getCourseLeaderboard = async (req, res) => {
  try {
    const leaderboard = await StudentPoints.findAll({
      order: [['points', 'DESC']],
      limit: 50,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email'],
          required: false
        },
        {
          model: LicensedUser,
          as: 'licensedUser',
          attributes: ['name', 'email'],
          required: false
        }
      ]
    });

    const formattedLeaderboard = leaderboard.map((entry, index) => ({
      rank: index + 1,
      studentId: entry.studentId,
      name: entry.user?.name || entry.licensedUser?.name || `Student ${entry.studentId}`,
      email: entry.user?.email || entry.licensedUser?.email || '',
      points: entry.points,
      contentCompleted: entry.totalContentCompleted,
      modulesCompleted: entry.totalModulesCompleted,
      coursesCompleted: entry.totalCoursesCompleted
    }));

    res.json({ success: true, leaderboard: formattedLeaderboard });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Student Points
const getStudentPoints = async (req, res) => {
  try {
    const studentId = req.user?.id || 1;
    
    const [studentPoints] = await StudentPoints.findOrCreate({
      where: { studentId },
      defaults: { points: 0, totalContentCompleted: 0, totalModulesCompleted: 0, totalCoursesCompleted: 0 }
    });

    res.json({ success: true, points: studentPoints });
  } catch (error) {
    console.error('Get student points error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getCourseLeaderboard,
  getStudentPoints
};