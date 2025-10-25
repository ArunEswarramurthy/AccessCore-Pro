const express = require('express');
const router = express.Router();
const { validateUpcomingTestData } = require('../scripts/validate-upcoming-test-data');
const { TestSession, StudentsResults, User, LicensedUser, Test } = require('../models');
const { Op } = require('sequelize');

/**
 * Pre-test validation endpoint
 * Validates that the system is ready for upcoming tests
 */
router.get('/pre-test-check', async (req, res) => {
  try {
    console.log('🔍 Running pre-test validation check...');
    
    const validation = await validateUpcomingTestData();
    
    res.json({
      success: validation.success,
      message: validation.success ? 
        'System is ready for upcoming tests' : 
        'Issues found that need attention',
      issues: validation.issues,
      totalIssues: validation.totalIssues,
      recommendations: validation.success ? [
        'System validated successfully',
        'Student data will be properly captured',
        'Admin reports will show real student information'
      ] : [
        'Fix database schema issues if any',
        'Clean up placeholder data',
        'Verify LicensedUser table completeness',
        'Test with real student account'
      ]
    });
    
  } catch (error) {
    console.error('Pre-test validation error:', error);
    res.status(500).json({
      success: false,
      error: 'Validation check failed',
      details: error.message
    });
  }
});

/**
 * Test student data lookup
 * Validates that student lookup works for a given identifier
 */
router.post('/test-student-lookup', async (req, res) => {
  try {
    const { studentId } = req.body;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }
    
    console.log(`🔍 Testing student lookup for: ${studentId}`);
    
    let foundStudent = null;
    let lookupMethod = 'none';
    let additionalInfo = {};
    
    // Email-based lookup
    if (studentId.includes('@')) {
      const licensedUser = await LicensedUser.findOne({
        where: { email: studentId }
      });
      
      if (licensedUser) {
        foundStudent = {
          name: licensedUser.name,
          email: licensedUser.email,
          department: licensedUser.department,
          sinNumber: licensedUser.sin_number
        };
        lookupMethod = 'email_licensed_user';
      } else {
        // Try User table
        const user = await User.findOne({
          where: { email: studentId }
        });
        
        if (user) {
          foundStudent = {
            name: user.name,
            email: user.email,
            department: 'N/A',
            sinNumber: 'N/A'
          };
          lookupMethod = 'email_user';
        }
      }
    }
    
    // Numeric ID lookup
    else {
      const numericId = parseInt(studentId);
      if (!isNaN(numericId)) {
        const user = await User.findByPk(numericId);
        if (user) {
          foundStudent = {
            name: user.name,
            email: user.email,
            department: 'N/A',
            sinNumber: 'N/A'
          };
          lookupMethod = 'numeric_user';
          
          // Check for corresponding LicensedUser
          const licensedUser = await LicensedUser.findOne({
            where: { email: user.email }
          });
          
          if (licensedUser) {
            foundStudent.name = licensedUser.name || user.name;
            foundStudent.department = licensedUser.department;
            foundStudent.sinNumber = licensedUser.sin_number;
            lookupMethod = 'numeric_user_with_licensed';
            additionalInfo.hasLicensedUserRecord = true;
          }
        }
      }
      
      // Try direct LicensedUser lookup
      if (!foundStudent) {
        const licensedUser = await LicensedUser.findByPk(studentId);
        if (licensedUser) {
          foundStudent = {
            name: licensedUser.name,
            email: licensedUser.email,
            department: licensedUser.department,
            sinNumber: licensedUser.sin_number
          };
          lookupMethod = 'direct_licensed_user';
        }
      }
    }
    
    res.json({
      success: !!foundStudent,
      studentId,
      foundStudent,
      lookupMethod,
      additionalInfo,
      message: foundStudent ? 
        'Student lookup successful' : 
        'Student not found in database'
    });
    
  } catch (error) {
    console.error('Student lookup test error:', error);
    res.status(500).json({
      success: false,
      error: 'Student lookup test failed',
      details: error.message
    });
  }
});

/**
 * Simulate test completion
 * Simulates what would happen when a student completes a test
 */
router.post('/simulate-test-completion', async (req, res) => {
  try {
    const { studentId, testId = 'SIMULATION_TEST', score = 85, maxScore = 100 } = req.body;
    
    if (!studentId) {
      return res.status(400).json({
        success: false,
        error: 'Student ID is required'
      });
    }
    
    console.log(`🎯 Simulating test completion for: ${studentId}`);
    
    // Perform student lookup
    let studentData = null;
    
    if (studentId.includes('@')) {
      const licensedUser = await LicensedUser.findOne({
        where: { email: studentId }
      });
      
      if (licensedUser) {
        studentData = {
          name: licensedUser.name,
          email: licensedUser.email,
          department: licensedUser.department || 'N/A',
          sinNumber: licensedUser.sin_number || 'N/A'
        };
      }
    } else {
      const numericId = parseInt(studentId);
      if (!isNaN(numericId)) {
        const user = await User.findByPk(numericId);
        if (user) {
          const licensedUser = await LicensedUser.findOne({
            where: { email: user.email }
          });
          
          studentData = {
            name: licensedUser?.name || user.name,
            email: licensedUser?.email || user.email,
            department: licensedUser?.department || 'N/A',
            sinNumber: licensedUser?.sin_number || 'N/A'
          };
        }
      }
    }
    
    if (!studentData) {
      return res.json({
        success: false,
        error: 'Student not found',
        message: 'Cannot simulate test completion - student lookup failed'
      });
    }
    
    // Simulate what would be saved to StudentsResults
    const simulatedResult = {
      testId,
      testName: 'Simulation Test',
      userEmail: studentData.email,
      studentName: studentData.name,
      department: studentData.department,
      sinNumber: studentData.sinNumber,
      totalScore: score,
      maxScore,
      percentage: Math.round((score / maxScore) * 100),
      completedAt: new Date(),
      sessionId: 'SIMULATION_' + Date.now()
    };
    
    res.json({
      success: true,
      message: 'Test completion simulation successful',
      studentLookup: {
        found: true,
        method: studentId.includes('@') ? 'email' : 'numeric_id',
        data: studentData
      },
      simulatedResult,
      adminReportWouldShow: {
        testName: simulatedResult.testName,
        studentName: simulatedResult.studentName,
        email: simulatedResult.userEmail,
        department: simulatedResult.department,
        sinNumber: simulatedResult.sinNumber,
        score: `${simulatedResult.totalScore}/${simulatedResult.maxScore}`,
        percentage: `${simulatedResult.percentage}%`
      },
      validation: {
        hasRealStudentName: simulatedResult.studentName !== 'Test Student',
        hasRealEmail: simulatedResult.userEmail !== 'test@example.com',
        hasValidDepartment: simulatedResult.department !== 'N/A',
        hasValidSIN: simulatedResult.sinNumber !== 'N/A'
      }
    });
    
  } catch (error) {
    console.error('Test completion simulation error:', error);
    res.status(500).json({
      success: false,
      error: 'Simulation failed',
      details: error.message
    });
  }
});

/**
 * Check for placeholder data
 * Identifies any remaining placeholder data in the system
 */
router.get('/check-placeholder-data', async (req, res) => {
  try {
    console.log('🔍 Checking for placeholder data...');
    
    const placeholderResults = await StudentsResults.findAll({
      where: {
        [Op.or]: [
          { studentName: 'Test Student' },
          { userEmail: 'test@example.com' },
          { studentName: { [Op.like]: '%placeholder%' } },
          { userEmail: { [Op.like]: '%placeholder%' } },
          { studentName: { [Op.like]: '%test%' } },
          { userEmail: { [Op.like]: '%test@%' } }
        ]
      },
      order: [['completedAt', 'DESC']]
    });
    
    const placeholderSessions = await TestSession.findAll({
      where: {
        [Op.or]: [
          { studentId: 'test_student' },
          { studentId: { [Op.like]: '%test%' } },
          { studentId: { [Op.like]: '%placeholder%' } }
        ]
      },
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      placeholderResults: placeholderResults.map(result => ({
        id: result.id,
        testName: result.testName,
        studentName: result.studentName,
        userEmail: result.userEmail,
        completedAt: result.completedAt
      })),
      placeholderSessions: placeholderSessions.map(session => ({
        id: session.id,
        testId: session.testId,
        studentId: session.studentId,
        status: session.status,
        createdAt: session.createdAt
      })),
      totalPlaceholderResults: placeholderResults.length,
      totalPlaceholderSessions: placeholderSessions.length,
      hasPlaceholderData: placeholderResults.length > 0 || placeholderSessions.length > 0,
      message: (placeholderResults.length > 0 || placeholderSessions.length > 0) ?
        'Placeholder data found - needs cleanup' :
        'No placeholder data found'
    });
    
  } catch (error) {
    console.error('Placeholder data check error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check placeholder data',
      details: error.message
    });
  }
});

module.exports = router;