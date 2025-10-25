const { Badge, StudentBadge, CourseEnrollment, StudentsResults } = require('../models');

// Admin: Create Badge
const createBadge = async (req, res) => {
  try {
    const { name, description, icon, criteria, points } = req.body;

    const badge = await Badge.create({
      name,
      description,
      icon: icon || 'award',
      criteria: typeof criteria === 'string' ? JSON.parse(criteria) : criteria,
      points: parseInt(points) || 0
    });

    res.status(201).json({ success: true, badge });
  } catch (error) {
    console.error('Create badge error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get All Badges
const getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.findAll({
      order: [['points', 'ASC']]
    });

    res.json({ success: true, badges });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Student Badges
const getStudentBadges = async (req, res) => {
  try {
    const studentId = req.user?.id || 1; // Default student ID

    const studentBadges = await StudentBadge.findAll({
      where: { studentId },
      include: [
        {
          model: Badge,
          as: 'badge'
        }
      ],
      order: [['earnedAt', 'DESC']]
    });

    res.json({ success: true, badges: studentBadges });
  } catch (error) {
    console.error('Get student badges error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const { type = 'points', limit = 10 } = req.query;

    // For now, return mock data since we need proper user associations
    const mockLeaderboard = [
      { studentId: 1, totalPoints: 150, badgeCount: 5, completedCourses: 3 },
      { studentId: 2, totalPoints: 120, badgeCount: 4, completedCourses: 2 },
      { studentId: 3, totalPoints: 100, badgeCount: 3, completedCourses: 2 },
      { studentId: 4, totalPoints: 80, badgeCount: 2, completedCourses: 1 },
      { studentId: 5, totalPoints: 60, badgeCount: 2, completedCourses: 1 }
    ];

    res.json({ success: true, leaderboard: mockLeaderboard.slice(0, parseInt(limit)) });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get Student Stats
const getStudentStats = async (req, res) => {
  try {
    const studentId = req.user?.id || 1; // Default student ID

    const totalBadges = await StudentBadge.count({ where: { studentId } });
    
    const coursesCompleted = await CourseEnrollment.count({
      where: { 
        studentId, 
        completedAt: { [require('sequelize').Op.not]: null } 
      }
    });
    
    const coursesEnrolled = await CourseEnrollment.count({ where: { studentId } });

    // Mock data for now
    const stats = {
      totalBadges,
      totalPoints: totalBadges * 25, // Mock calculation
      coursesCompleted,
      coursesEnrolled,
      averageTestScore: 85 // Mock average
    };

    res.json({ success: true, stats });
  } catch (error) {
    console.error('Get student stats error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// Check and Award Badges (helper function)
const checkAndAwardBadges = async (studentId) => {
  try {
    const badges = await Badge.findAll();
    
    for (const badge of badges) {
      const alreadyEarned = await StudentBadge.findOne({
        where: { studentId, badgeId: badge.id }
      });

      if (alreadyEarned) continue;

      const criteria = badge.criteria;
      let shouldAward = false;

      switch (criteria.type) {
        case 'course_completion':
          const completedCourses = await CourseEnrollment.count({
            where: { 
              studentId, 
              completedAt: { [require('sequelize').Op.not]: null } 
            }
          });
          shouldAward = completedCourses >= criteria.count;
          break;

        case 'test_score':
          // Mock implementation - would need proper test results integration
          shouldAward = false;
          break;

        case 'total_points':
          const earnedBadges = await StudentBadge.count({ where: { studentId } });
          const totalPoints = earnedBadges * 25; // Mock calculation
          shouldAward = totalPoints >= criteria.points;
          break;
      }

      if (shouldAward) {
        await StudentBadge.create({
          studentId,
          badgeId: badge.id
        });
      }
    }
  } catch (error) {
    console.error('Error checking badges:', error);
  }
};

module.exports = {
  createBadge,
  getAllBadges,
  getStudentBadges,
  checkAndAwardBadges,
  getLeaderboard,
  getStudentStats
};