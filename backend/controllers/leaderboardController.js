const { LicensedUser, TestSession, PracticeResult, User, sequelize } = require('../models');
const { Op } = require('sequelize');

// Get dynamic leaderboard for licensed users only
exports.getLeaderboard = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    console.log('📊 Fetching dynamic leaderboard for licensed users...');

    // Get all licensed users first
    const licensedUsers = await LicensedUser.findAll({
      attributes: ['id', 'name', 'email', 'department', 'sinNumber', 'createdAt'],
      where: { activated: true },
      limit: parseInt(limit)
    });

    console.log(`✅ Found ${licensedUsers.length} licensed users`);

    if (licensedUsers.length === 0) {
      return res.json({
        success: true,
        leaderboard: [],
        stats: {
          totalLicensedUsers: 0,
          activeLicensedUsers: 0,
          averageTestsPerUser: 0,
          overallAverageScore: 0,
          topPerformer: null,
          lastUpdated: new Date().toISOString()
        },
        message: 'No licensed users found. Please add licensed users first.'
      });
    }

    // Get test sessions for each user
    const leaderboardData = await Promise.all(
      licensedUsers.map(async (user) => {
        const completedSessions = await TestSession.findAll({
          where: {
            studentId: user.id,
            status: 'completed'
          },
          attributes: ['totalScore', 'maxScore', 'completedAt'],
          order: [['completedAt', 'DESC']]
        });

        const testCount = completedSessions.length;
        let averageScore = 0;
        let bestScore = 0;
        let totalPoints = 0;

        if (testCount > 0) {
          const scores = completedSessions.map(s => 
            s.maxScore > 0 ? (s.totalScore / s.maxScore) * 100 : 0
          );
          averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
          bestScore = Math.max(...scores);
          totalPoints = completedSessions.reduce((sum, s) => sum + s.totalScore, 0);
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          department: user.department,
          sinNumber: user.sinNumber,
          createdAt: user.createdAt,
          testCount,
          averageScore: Math.round(averageScore * 10) / 10,
          bestScore: Math.round(bestScore * 10) / 10,
          totalPoints,
          lastTestDate: testCount > 0 ? 
            Math.max(...completedSessions.map(s => new Date(s.completedAt).getTime())) : null
        };
      })
    );

    // Sort by average score, then test count, then total points
    const sortedData = leaderboardData.sort((a, b) => {
      if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
      if (b.testCount !== a.testCount) return b.testCount - a.testCount;
      return b.totalPoints - a.totalPoints;
    });

    console.log(`✅ Processed ${sortedData.length} licensed users`);

    // Format leaderboard data
    const leaderboard = sortedData.map((user, index) => {
      // Determine year based on creation date (simple logic)
      const joinYear = new Date(user.createdAt).getFullYear();
      const currentYear = new Date().getFullYear();
      const yearDiff = currentYear - joinYear;
      const academicYear = yearDiff <= 0 ? '1st' : 
                          yearDiff === 1 ? '2nd' : 
                          yearDiff === 2 ? '3rd' : '4th';

      return {
        rank: index + 1,
        studentId: user.id,
        studentName: user.name,
        email: user.email,
        department: user.department || 'N/A',
        year: academicYear,
        sinNumber: user.sinNumber,
        testCount: user.testCount || 0,
        averageScore: user.averageScore ? Math.round(user.averageScore * 10) / 10 : 0,
        bestScore: user.bestScore ? Math.round(user.bestScore * 10) / 10 : 0,
        totalPoints: user.totalPoints || 0,
        lastTestDate: user.lastTestDate,
        joinDate: user.createdAt,
        isLicensedUser: true
      };
    });

    // Calculate additional stats
    const totalLicensedUsers = await LicensedUser.count();
    const activeLicensedUsers = leaderboard.length;
    const averageTestsPerUser = leaderboard.length > 0 ? 
      Math.round(leaderboard.reduce((sum, user) => sum + user.testCount, 0) / leaderboard.length) : 0;
    const overallAverageScore = leaderboard.length > 0 ?
      Math.round(leaderboard.reduce((sum, user) => sum + user.averageScore, 0) / leaderboard.length) : 0;

    res.json({
      success: true,
      leaderboard,
      stats: {
        totalLicensedUsers,
        activeLicensedUsers,
        averageTestsPerUser,
        overallAverageScore,
        topPerformer: leaderboard[0] || null,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error fetching leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch leaderboard'
    });
  }
};

// Get leaderboard by department
exports.getLeaderboardByDepartment = async (req, res) => {
  try {
    const { department } = req.params;
    const { limit = 20 } = req.query;

    console.log(`📊 Fetching leaderboard for department: ${department}`);

    const [leaderboardData] = await sequelize.query(`
      SELECT 
        lu.id,
        lu.name,
        lu.email,
        lu.department,
        lu.sinNumber,
        lu.createdAt,
        COUNT(ts.id) as testCount,
        AVG(CASE WHEN ts.status = 'completed' AND ts.maxScore > 0 
            THEN CAST(ts.totalScore AS FLOAT) / CAST(ts.maxScore AS FLOAT) * 100 
            ELSE NULL END) as averageScore,
        MAX(CASE WHEN ts.status = 'completed' AND ts.maxScore > 0 
            THEN CAST(ts.totalScore AS FLOAT) / CAST(ts.maxScore AS FLOAT) * 100 
            ELSE 0 END) as bestScore,
        SUM(ts.totalScore) as totalPoints
      FROM LicensedUsers lu
      LEFT JOIN TestSessions ts ON lu.id = ts.studentId AND ts.status = 'completed'
      WHERE lu.department = ?
      GROUP BY lu.id, lu.name, lu.email, lu.department, lu.sinNumber, lu.createdAt
      ORDER BY averageScore DESC, testCount DESC
      LIMIT ?
    `, { replacements: [department, parseInt(limit)] });

    const leaderboard = leaderboardData.map((user, index) => ({
      rank: index + 1,
      studentId: user.id,
      studentName: user.name,
      department: user.department,
      testCount: user.testCount || 0,
      averageScore: user.averageScore ? Math.round(user.averageScore * 10) / 10 : 0,
      bestScore: user.bestScore ? Math.round(user.bestScore * 10) / 10 : 0,
      totalPoints: user.totalPoints || 0
    }));

    res.json({
      success: true,
      department,
      leaderboard,
      count: leaderboard.length
    });

  } catch (error) {
    console.error('❌ Error fetching department leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch department leaderboard'
    });
  }
};

// Get practice leaderboard
exports.getPracticeLeaderboard = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    console.log('📚 Fetching practice leaderboard...');

    // Get practice results grouped by student_id
    const practiceData = await PracticeResult.findAll({
      attributes: [
        'student_id',
        [sequelize.fn('COUNT', sequelize.col('id')), 'practiceCount'],
        [sequelize.fn('AVG', sequelize.col('score')), 'averageScore'],
        [sequelize.fn('MAX', sequelize.col('score')), 'bestScore'],
        [sequelize.fn('SUM', sequelize.col('score')), 'totalScore']
      ],
      group: ['student_id'],
      order: [[sequelize.fn('AVG', sequelize.col('score')), 'DESC']],
      limit: parseInt(limit),
      raw: true
    });

    const leaderboard = practiceData.map((user, index) => {
      const userName = `Practice User ${user.student_id || index + 1}`;
      
      return {
        rank: index + 1,
        studentId: user.student_id || `practice_${index + 1}`,
        studentName: userName,
        email: `practice${user.student_id || index + 1}@example.com`,
        department: 'Practice',
        year: 'N/A',
        sinNumber: 'PRACTICE',
        testCount: parseInt(user.practiceCount) || 0,
        averageScore: Math.round((parseFloat(user.averageScore) || 0) * 10) / 10,
        bestScore: Math.round((parseFloat(user.bestScore) || 0) * 10) / 10,
        totalPoints: parseInt(user.totalScore) || 0,
        isPracticeUser: true
      };
    });

    res.json({
      success: true,
      leaderboard,
      stats: {
        totalPracticeUsers: leaderboard.length,
        averageTestsPerUser: leaderboard.length > 0 ? 
          Math.round(leaderboard.reduce((sum, user) => sum + user.testCount, 0) / leaderboard.length) : 0,
        overallAverageScore: leaderboard.length > 0 ?
          Math.round(leaderboard.reduce((sum, user) => sum + user.averageScore, 0) / leaderboard.length) : 0,
        topPerformer: leaderboard[0] || null,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error fetching practice leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch practice leaderboard'
    });
  }
};

// Get combined leaderboard (licensed users + practice)
exports.getCombinedLeaderboard = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    
    console.log('🔄 Fetching combined leaderboard...');

    // Get licensed users data directly
    const licensedUsers = await LicensedUser.findAll({
      attributes: ['id', 'name', 'email', 'department', 'sin_number', 'created_at'],
      where: { activated: true },
      limit: Math.floor(parseInt(limit) / 2)
    });

    const licensedLeaderboard = await Promise.all(
      licensedUsers.map(async (user) => {
        const completedSessions = await TestSession.findAll({
          where: { studentId: user.id, status: 'completed' },
          attributes: ['totalScore', 'maxScore']
        });

        const testCount = completedSessions.length;
        let averageScore = 0;
        if (testCount > 0) {
          const scores = completedSessions.map(s => 
            s.maxScore > 0 ? (s.totalScore / s.maxScore) * 100 : 0
          );
          averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        }

        return {
          studentId: user.id,
          studentName: user.name,
          email: user.email,
          department: user.department,
          testCount,
          averageScore: Math.round(averageScore * 10) / 10,
          totalPoints: completedSessions.reduce((sum, s) => sum + s.totalScore, 0),
          isLicensedUser: true
        };
      })
    );

    // Get practice data directly
    const practiceData = await PracticeResult.findAll({
      attributes: [
        'student_id',
        [sequelize.fn('COUNT', sequelize.col('id')), 'practiceCount'],
        [sequelize.fn('AVG', sequelize.col('score')), 'averageScore'],
        [sequelize.fn('SUM', sequelize.col('score')), 'totalScore']
      ],
      group: ['student_id'],
      order: [[sequelize.fn('AVG', sequelize.col('score')), 'DESC']],
      limit: Math.floor(parseInt(limit) / 2),
      raw: true
    });

    const practiceLeaderboard = practiceData.map((user, index) => ({
      studentId: user.student_id || `practice_${index + 1}`,
      studentName: `Practice User ${user.student_id || index + 1}`,
      email: `practice${user.student_id || index + 1}@example.com`,
      department: 'Practice',
      testCount: parseInt(user.practiceCount) || 0,
      averageScore: Math.round((parseFloat(user.averageScore) || 0) * 10) / 10,
      totalPoints: parseInt(user.totalScore) || 0,
      isPracticeUser: true
    }));

    // Combine and sort
    const combinedLeaderboard = [...licensedLeaderboard, ...practiceLeaderboard]
      .sort((a, b) => {
        if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
        if (b.testCount !== a.testCount) return b.testCount - a.testCount;
        return b.totalPoints - a.totalPoints;
      })
      .map((user, index) => ({ ...user, rank: index + 1 }));

    res.json({
      success: true,
      leaderboard: combinedLeaderboard,
      stats: {
        totalUsers: combinedLeaderboard.length,
        licensedUsers: licensedLeaderboard.length,
        practiceUsers: practiceLeaderboard.length,
        overallAverageScore: combinedLeaderboard.length > 0 ?
          Math.round(combinedLeaderboard.reduce((sum, user) => sum + user.averageScore, 0) / combinedLeaderboard.length) : 0,
        topPerformer: combinedLeaderboard[0] || null,
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Error fetching combined leaderboard:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch combined leaderboard'
    });
  }
};