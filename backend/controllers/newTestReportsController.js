const { TestSession, StudentsResults, Test, User, LicensedUser, sequelize } = require('../models');
const { Op } = require('sequelize');

/**
 * NEW Admin Test Reports Controller
 * Clean implementation with proper student data display
 */

// Get all test reports with real student data
const getTestReports = async (req, res) => {
  try {
    console.log('🔍 Fetching test reports with real student data...');
    
    // Get all completed test sessions with student data
    const testSessions = await TestSession.findAll({
      where: {
        status: ['completed', 'submitted', 'auto-submitted']
      },
      include: [{
        model: Test,
        as: 'test',
        attributes: ['testId', 'name', 'description']
      }],
      order: [['completedAt', 'DESC']]
    });
    
    // Get all results from StudentsResults table
    const studentsResults = await StudentsResults.findAll({
      order: [['completedAt', 'DESC']]
    });
    
    // Combine and process all results
    const allResults = [];
    
    // Process TestSession results
    for (const session of testSessions) {
      const studentData = await getStudentData(session.studentId);
      
      allResults.push({
        testId: session.testId,
        testName: session.test?.name || `Test ${session.testId}`,
        studentId: session.studentId,
        studentName: studentData.name,
        studentEmail: studentData.email,
        sinNumber: studentData.sinNumber,
        department: studentData.department,
        totalScore: session.totalScore || 0,
        maxScore: session.maxScore || 100,
        percentage: session.maxScore > 0 ? Math.round((session.totalScore / session.maxScore) * 100) : 0,
        completedAt: session.completedAt,
        status: session.status,
        source: 'TestSession'
      });
    }
    
    // Process StudentsResults
    for (const result of studentsResults) {
      allResults.push({
        testId: result.testId || result.test_id,
        testName: result.testName || result.test_name,
        studentId: result.userEmail || result.user_email,
        studentName: result.studentName || result.student_name,
        studentEmail: result.userEmail || result.user_email,
        sinNumber: result.sinNumber || result.sin_number,
        department: result.department,
        totalScore: result.totalScore || result.total_score || 0,
        maxScore: result.maxScore || result.max_score || 100,
        percentage: result.percentage || 0,
        completedAt: result.completedAt || result.completed_at,
        status: 'completed',
        source: 'StudentsResults'
      });
    }
    
    // Remove duplicates and sort
    const uniqueResults = removeDuplicates(allResults);
    uniqueResults.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    
    // Group by test for summary
    const testSummary = groupByTest(uniqueResults);
    
    console.log(`✅ Found ${uniqueResults.length} test results from ${testSummary.length} tests`);
    
    res.json({
      success: true,
      results: uniqueResults,
      testSummary,
      totalResults: uniqueResults.length,
      totalTests: testSummary.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching test reports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch test reports',
      details: error.message
    });
  }
};

// Get detailed results for a specific test
const getTestDetails = async (req, res) => {
  try {
    const { testId } = req.params;
    console.log(`🔍 Fetching details for test: ${testId}`);
    
    // Get test info
    const test = await Test.findOne({
      where: { testId }
    });
    
    if (!test) {
      return res.status(404).json({
        success: false,
        error: 'Test not found'
      });
    }
    
    // Get all results for this test
    const [sessionResults, studentsResults] = await Promise.all([
      TestSession.findAll({
        where: {
          testId,
          status: ['completed', 'submitted', 'auto-submitted']
        },
        order: [['completedAt', 'DESC']]
      }),
      StudentsResults.findAll({
        where: {
          [Op.or]: [
            { testId },
            { test_id: testId }
          ]
        },
        order: [['completedAt', 'DESC']]
      })
    ]);
    
    // Process results with student data
    const results = [];
    
    // Process TestSession results
    for (const session of sessionResults) {
      const studentData = await getStudentData(session.studentId);
      
      results.push({
        studentId: session.studentId,
        studentName: studentData.name,
        studentEmail: studentData.email,
        sinNumber: studentData.sinNumber,
        department: studentData.department,
        totalScore: session.totalScore || 0,
        maxScore: session.maxScore || 100,
        percentage: session.maxScore > 0 ? Math.round((session.totalScore / session.maxScore) * 100) : 0,
        completedAt: session.completedAt,
        status: session.status
      });
    }
    
    // Process StudentsResults
    for (const result of studentsResults) {
      // Check if already added from TestSession
      const exists = results.find(r => 
        r.studentEmail === (result.userEmail || result.user_email) &&
        Math.abs(new Date(r.completedAt) - new Date(result.completedAt || result.completed_at)) < 60000
      );
      
      if (!exists) {
        results.push({
          studentId: result.userEmail || result.user_email,
          studentName: result.studentName || result.student_name,
          studentEmail: result.userEmail || result.user_email,
          sinNumber: result.sinNumber || result.sin_number,
          department: result.department,
          totalScore: result.totalScore || result.total_score || 0,
          maxScore: result.maxScore || result.max_score || 100,
          percentage: result.percentage || 0,
          completedAt: result.completedAt || result.completed_at,
          status: 'completed'
        });
      }
    }
    
    // Calculate statistics
    const stats = calculateTestStats(results);
    
    console.log(`✅ Found ${results.length} students for test ${testId}`);
    
    res.json({
      success: true,
      test: {
        testId: test.testId,
        testName: test.name,
        description: test.description
      },
      results,
      stats,
      totalStudents: results.length
    });
    
  } catch (error) {
    console.error('❌ Error fetching test details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch test details',
      details: error.message
    });
  }
};

// Helper function to get student data
async function getStudentData(studentId) {
  try {
    let studentData = {
      name: 'Unknown Student',
      email: 'N/A',
      sinNumber: 'N/A',
      department: 'N/A'
    };
    
    // If studentId is an email, search by email
    if (studentId && studentId.includes('@')) {
      const licensedUser = await LicensedUser.findOne({
        where: { email: studentId }
      });
      
      if (licensedUser) {
        studentData = {
          name: licensedUser.name || licensedUser.email,
          email: licensedUser.email,
          sinNumber: licensedUser.sin_number || 'N/A',
          department: licensedUser.department || 'N/A'
        };
      } else {
        // Try User table
        const user = await User.findOne({
          where: { email: studentId }
        });
        
        if (user) {
          studentData = {
            name: user.name || user.email,
            email: user.email,
            sinNumber: 'N/A',
            department: 'N/A'
          };
        } else {
          // Use email as fallback
          studentData.email = studentId;
          studentData.name = studentId.split('@')[0];
        }
      }
    } else {
      // Try numeric ID lookup
      const numericId = parseInt(studentId);
      if (!isNaN(numericId)) {
        const user = await User.findByPk(numericId);
        if (user) {
          const licensedUser = await LicensedUser.findOne({
            where: { email: user.email }
          });
          
          studentData = {
            name: licensedUser?.name || user.name || user.email,
            email: licensedUser?.email || user.email,
            sinNumber: licensedUser?.sin_number || 'N/A',
            department: licensedUser?.department || 'N/A'
          };
        }
      } else {
        // Try direct LicensedUser lookup
        const licensedUser = await LicensedUser.findByPk(studentId);
        if (licensedUser) {
          studentData = {
            name: licensedUser.name,
            email: licensedUser.email,
            sinNumber: licensedUser.sin_number || 'N/A',
            department: licensedUser.department || 'N/A'
          };
        }
      }
    }
    
    return studentData;
  } catch (error) {
    console.error('Error getting student data:', error);
    return {
      name: 'Unknown Student',
      email: 'N/A',
      sinNumber: 'N/A',
      department: 'N/A'
    };
  }
}

// Helper function to remove duplicates
function removeDuplicates(results) {
  const seen = new Set();
  return results.filter(result => {
    const key = `${result.testId}-${result.studentEmail}-${result.completedAt}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

// Helper function to group results by test
function groupByTest(results) {
  const testGroups = {};
  
  results.forEach(result => {
    const testId = result.testId;
    if (!testGroups[testId]) {
      testGroups[testId] = {
        testId,
        testName: result.testName,
        totalStudents: 0,
        passedStudents: 0,
        failedStudents: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 100,
        lastCompleted: null
      };
    }
    
    const group = testGroups[testId];
    group.totalStudents++;
    
    if (result.percentage >= 60) {
      group.passedStudents++;
    } else {
      group.failedStudents++;
    }
    
    group.highestScore = Math.max(group.highestScore, result.percentage);
    group.lowestScore = Math.min(group.lowestScore, result.percentage);
    
    if (!group.lastCompleted || new Date(result.completedAt) > new Date(group.lastCompleted)) {
      group.lastCompleted = result.completedAt;
    }
  });
  
  // Calculate average scores
  Object.values(testGroups).forEach(group => {
    const testResults = results.filter(r => r.testId === group.testId);
    const totalScore = testResults.reduce((sum, r) => sum + r.percentage, 0);
    group.averageScore = Math.round(totalScore / testResults.length);
  });
  
  return Object.values(testGroups);
}

// Helper function to calculate test statistics
function calculateTestStats(results) {
  if (results.length === 0) {
    return {
      totalStudents: 0,
      passedStudents: 0,
      failedStudents: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0
    };
  }
  
  const totalStudents = results.length;
  const passedStudents = results.filter(r => r.percentage >= 60).length;
  const failedStudents = totalStudents - passedStudents;
  const totalScore = results.reduce((sum, r) => sum + r.percentage, 0);
  const averageScore = Math.round(totalScore / totalStudents);
  const highestScore = Math.max(...results.map(r => r.percentage));
  const lowestScore = Math.min(...results.map(r => r.percentage));
  const passRate = Math.round((passedStudents / totalStudents) * 100);
  
  return {
    totalStudents,
    passedStudents,
    failedStudents,
    averageScore,
    highestScore,
    lowestScore,
    passRate
  };
}

module.exports = {
  getTestReports,
  getTestDetails
};