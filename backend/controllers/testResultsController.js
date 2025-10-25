const { TestSession, SectionSubmission, StudentsResults, Test, Section, MCQ, CodingQuestion, User, LicensedUser, sequelize } = require('../models');
const { Op } = require('sequelize');
const ExcelJS = require('exceljs');

// Get test results for a specific test and student
exports.getTestResult = async (req, res) => {
  try {
    const { testId, studentId } = req.params;

    // First try to get from TestSession (section-based tests)
    let testResult = await TestSession.findOne({
      where: { testId, studentId },
      include: [{
        model: SectionSubmission,
        as: 'submissions',
        include: [{
          model: Section,
          as: 'section',
          include: [
            { model: MCQ },
            { model: CodingQuestion, as: 'codingQuestions' }
          ]
        }]
      }]
    });

    if (testResult) {
      // Get test details
      const test = await Test.findByPk(testId);
      
      // Format section-based test results
      const formattedResult = {
        testId: testResult.testId,
        testName: test?.name || 'Unknown Test',
        totalScore: testResult.totalScore,
        maxScore: testResult.maxScore,
        percentage: Math.round((testResult.totalScore / testResult.maxScore) * 100),
        status: testResult.status,
        completedAt: testResult.completedAt,
        startedAt: testResult.startedAt,
        hasMCQQuestions: false,
        hasCodingQuestions: false,
        mcqResults: {
          totalQuestions: 0,
          correctAnswers: 0,
          unansweredCount: 0,
          questions: []
        },
        codingResults: []
      };

      // Process section submissions
      for (const submission of testResult.submissions || []) {
        const mcqAnswers = JSON.parse(submission.mcqAnswers || '{}');
        const detailedCodingResults = JSON.parse(submission.detailedCodingResults || '[]');
        
        // Process MCQ results
        if (submission.section?.MCQs && submission.section.MCQs.length > 0) {
          formattedResult.hasMCQQuestions = true;
          for (const mcq of submission.section.MCQs) {
            formattedResult.mcqResults.totalQuestions++;
            const userAnswer = mcqAnswers[mcq.id];
            const isCorrect = userAnswer === mcq.correctOptionLetter;
            if (isCorrect) formattedResult.mcqResults.correctAnswers++;
            if (!userAnswer) formattedResult.mcqResults.unansweredCount++;
            
            formattedResult.mcqResults.questions.push({
              id: mcq.id,
              questionText: mcq.questionText,
              optionA: mcq.optionA,
              optionB: mcq.optionB,
              optionC: mcq.optionC,
              optionD: mcq.optionD,
              correctOption: mcq.correctOption,
              correctOptionLetter: mcq.correctOptionLetter,
              userAnswer: userAnswer || null,
              isCorrect,
              explanation: mcq.explanation
            });
          }
        }
        
        // Process coding results
        if (detailedCodingResults && detailedCodingResults.length > 0) {
          formattedResult.hasCodingQuestions = true;
          detailedCodingResults.forEach((codingResult, index) => {
            const testCasesPassed = codingResult.testCasesPassed || codingResult.summary?.passed || 0;
            const totalTestCases = codingResult.totalTestCases || codingResult.summary?.total || 0;
            const score = codingResult.score || codingResult.codingResult?.score || 0;
            const maxScore = codingResult.maxScore || codingResult.codingResult?.maxScore || 10;
            const percentage = totalTestCases > 0 ? Math.round((testCasesPassed / totalTestCases) * 100) : 0;
            
            let grade = 'F';
            if (percentage >= 90) grade = 'A+';
            else if (percentage >= 80) grade = 'A';
            else if (percentage >= 70) grade = 'B+';
            else if (percentage >= 60) grade = 'B';
            else if (percentage >= 50) grade = 'C';
            else if (percentage >= 40) grade = 'D';
            
            formattedResult.codingResults.push({
              submissionId: codingResult.submissionId || index + 1,
              questionNumber: index + 1,
              questionName: codingResult.questionName || `Problem ${index + 1}`,
              problemStatement: codingResult.problemStatement || 'Coding Problem',
              testCasesPassed: testCasesPassed,
              totalTestCases: totalTestCases,
              score: score,
              maxScore: maxScore,
              language: codingResult.language || 'Unknown',
              status: testCasesPassed === totalTestCases ? 'All Passed' : 
                     testCasesPassed > 0 ? 'Partially Passed' : 'Failed',
              grade: grade,
              percentage: percentage,
              userCode: codingResult.code || '',
              testResults: codingResult.testResults || codingResult.results || [],
              executionTime: codingResult.executionTime || 0,
              memoryUsed: codingResult.memoryUsed || 0,
              errorMessage: codingResult.errorMessage || null,
              submittedAt: codingResult.submittedAt || new Date().toISOString(),
              compilationError: codingResult.compilationError || false,
              runtimeError: codingResult.runtimeError || false
            });
          });
        }
      }

      return res.json({
        success: true,
        testResult: formattedResult
      });
    }

    // If not found in TestSession, try StudentsResults (simple MCQ tests)
    testResult = await StudentsResults.findOne({
      where: { 
        testId, 
        [Op.or]: [
          { userEmail: { [Op.like]: `%${studentId}%` } },
          { sinNumber: { [Op.like]: `%${studentId}%` } },
          { studentName: { [Op.like]: `%${studentId}%` } }
        ]
      }
    });
    
    // Also check for coding submissions in CodeSubmission table
    if (!testResult) {
      const { CodeSubmission } = require('../models');
      const codingSubmissions = await CodeSubmission.findAll({
        where: { 
          testId, 
          studentId,
          isDryRun: false
        }
      });
      
      if (codingSubmissions && codingSubmissions.length > 0) {
        // Create a test result from coding submissions
        const totalScore = codingSubmissions.reduce((sum, sub) => sum + (sub.score || 0), 0);
        const maxScore = codingSubmissions.reduce((sum, sub) => sum + 10, 0);
        const percentage = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
        
        const formattedResult = {
          testId: testId,
          testName: `Coding Test ${testId}`,
          totalScore: totalScore,
          maxScore: maxScore,
          percentage: percentage,
          status: 'completed',
          completedAt: codingSubmissions[0].createdAt,
          startedAt: codingSubmissions[0].createdAt,
          hasMCQQuestions: false,
          hasCodingQuestions: true,
          mcqResults: {
            totalQuestions: 0,
            correctAnswers: 0,
            unansweredCount: 0,
            questions: []
          },
          codingResults: codingSubmissions.map((submission, index) => {
            const testResults = submission.testResults || [];
            const passedTests = testResults.filter(test => test.passed).length;
            const totalTests = testResults.length;
            const testPercentage = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
            
            let grade = 'F';
            if (testPercentage >= 90) grade = 'A+';
            else if (testPercentage >= 80) grade = 'A';
            else if (testPercentage >= 70) grade = 'B+';
            else if (testPercentage >= 60) grade = 'B';
            else if (testPercentage >= 50) grade = 'C';
            else if (testPercentage >= 40) grade = 'D';
            
            return {
              submissionId: submission.id,
              questionNumber: index + 1,
              questionName: `Problem ${index + 1}`,
              problemStatement: 'Coding Problem',
              testCasesPassed: passedTests,
              totalTestCases: totalTests,
              score: submission.score || 0,
              maxScore: 10,
              language: submission.language,
              status: passedTests === totalTests ? 'All Passed' : 
                     passedTests > 0 ? 'Partially Passed' : 'Failed',
              grade: grade,
              percentage: testPercentage,
              userCode: submission.code,
              testResults: testResults.map((result, tcIndex) => ({
                testCaseNumber: tcIndex + 1,
                input: result.input || '',
                expectedOutput: result.expectedOutput || '',
                actualOutput: result.actualOutput || '',
                passed: result.passed || false,
                error: result.error || null,
                executionTime: result.executionTime || 0,
                status: result.passed ? 'PASS' : 'FAIL'
              })),
              executionTime: submission.executionTime || 0,
              memoryUsed: submission.memoryUsed || 0,
              errorMessage: submission.errorMessage || null,
              submittedAt: submission.createdAt,
              compilationError: submission.status === 'compilation_error',
              runtimeError: submission.status === 'runtime_error'
            };
          })
        };
        
        return res.json({
          success: true,
          testResult: formattedResult
        });
      }
    }

    if (testResult) {
      const answers = JSON.parse(testResult.answers || '{}');
      
      // Get test and questions for detailed results
      const test = await Test.findByPk(testId, {
        include: [{
          model: Section,
          include: [{ model: MCQ }]
        }]
      });

      const formattedResult = {
        testId: testResult.testId,
        testName: testResult.testName,
        totalScore: testResult.totalScore,
        maxScore: testResult.maxScore,
        percentage: testResult.percentage,
        status: 'completed',
        completedAt: testResult.completedAt,
        startedAt: testResult.completedAt, // Use completedAt as startedAt for simple tests
        hasMCQQuestions: true,
        hasCodingQuestions: false,
        mcqResults: {
          totalQuestions: 0,
          correctAnswers: testResult.totalScore,
          unansweredCount: 0,
          questions: []
        },
        codingResults: []
      };

      // Process MCQ questions if test data is available
      if (test && test.Sections) {
        for (const section of test.Sections) {
          for (const mcq of section.MCQs || []) {
            formattedResult.mcqResults.totalQuestions++;
            const userAnswer = answers[mcq.id];
            const isCorrect = userAnswer === mcq.correctOptionLetter;
            if (!userAnswer) formattedResult.mcqResults.unansweredCount++;
            
            formattedResult.mcqResults.questions.push({
              id: mcq.id,
              questionText: mcq.questionText,
              optionA: mcq.optionA,
              optionB: mcq.optionB,
              optionC: mcq.optionC,
              optionD: mcq.optionD,
              correctOption: mcq.correctOption,
              correctOptionLetter: mcq.correctOptionLetter,
              userAnswer: userAnswer || null,
              isCorrect,
              explanation: mcq.explanation
            });
          }
        }
      }

      return res.json({
        success: true,
        testResult: formattedResult
      });
    }

    return res.status(404).json({
      success: false,
      error: 'Test result not found'
    });

  } catch (error) {
    console.error('Get test result error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get test result'
    });
  }
};

// Get all test results for a student
exports.getStudentTestResults = async (req, res) => {
  try {
    const { studentId } = req.params;

    // Get results from both TestSession and StudentsResults
    const [sessionResults, simpleResults] = await Promise.all([
      TestSession.findAll({
        where: { 
          studentId,
          status: ['completed', 'submitted']
        },
        include: [{
          model: Test,
          as: 'test',
          attributes: ['testId', 'name', 'description']
        }],
        order: [['completedAt', 'DESC']]
      }),
      StudentsResults.findAll({
        where: { 
          [Op.or]: [
            { userEmail: { [Op.like]: `%${studentId}%` } },
            { sinNumber: { [Op.like]: `%${studentId}%` } }
          ]
        },
        order: [['completedAt', 'DESC']]
      })
    ]);

    const allResults = [];

    // Format session-based results
    for (const session of sessionResults) {
      allResults.push({
        testId: session.testId,
        testName: session.test?.name || 'Unknown Test',
        totalScore: session.totalScore,
        maxScore: session.maxScore,
        percentage: Math.round((session.totalScore / session.maxScore) * 100),
        completedAt: session.completedAt,
        status: session.status,
        type: 'section-based'
      });
    }

    // Format simple test results
    for (const result of simpleResults) {
      allResults.push({
        testId: result.testId,
        testName: result.testName,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        percentage: result.percentage,
        completedAt: result.completedAt,
        status: 'completed',
        type: 'simple'
      });
    }

    // Sort by completion date
    allResults.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));

    res.json({
      success: true,
      results: allResults
    });

  } catch (error) {
    console.error('Get student test results error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get student test results'
    });
  }
};

// Get all test results for admin reports
exports.getAllTestResults = async (req, res) => {
  try {
    console.log('🔍 getAllTestResults API called with query:', req.query);
    const { testId, limit = 100, offset = 0 } = req.query;

    const whereClause = testId ? { testId } : {};

    // Get results from both sources
    const [sessionResults, simpleResults] = await Promise.all([
      TestSession.findAll({
        where: {
          ...whereClause,
          status: ['completed', 'submitted']
        },
        include: [{
          model: Test,
          as: 'test',
          attributes: ['testId', 'name', 'description']
        }],
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['completedAt', 'DESC']]
      }),
      StudentsResults.findAll({
        where: whereClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['completedAt', 'DESC']]
      })
    ]);
    
    console.log(`📊 Found ${sessionResults.length} session-based results and ${simpleResults.length} simple results`);
    
    // Log sample data for debugging
    if (simpleResults.length > 0) {
      console.log('🔍 Sample simple result:', {
        testId: simpleResults[0].testId,
        testName: simpleResults[0].testName,
        studentName: simpleResults[0].studentName,
        userEmail: simpleResults[0].userEmail,
        department: simpleResults[0].department,
        sinNumber: simpleResults[0].sinNumber
      });
    }

    const allResults = [];

    // Format session-based results
    for (const session of sessionResults) {
      let student = null;
      
      try {
        // Try LicensedUser first
        student = await LicensedUser.findByPk(session.studentId);
        
        // If not found, try User table
        if (!student) {
          const numericId = parseInt(session.studentId);
          if (!isNaN(numericId)) {
            const user = await User.findByPk(numericId);
            if (user) {
              // Check if there's a corresponding LicensedUser
              const licensedUser = await LicensedUser.findOne({ where: { email: user.email } });
              if (licensedUser) {
                student = licensedUser;
              } else {
                // Create a student object from User data
                student = {
                  name: user.name,
                  email: user.email,
                  department: 'N/A',
                  sin_number: 'N/A'
                };
              }
            }
          }
        }
        
        // If still no student found, try email/sin lookup
        if (!student) {
          student = await LicensedUser.findOne({
            where: {
              [Op.or]: [
                { email: session.studentId },
                { sin_number: session.studentId }
              ]
            }
          });
        }
      } catch (error) {
        console.error('Error finding student:', error);
      }
      
      // Only include results with real student data
      if (student && student.name && student.email) {
        allResults.push({
          testId: session.testId,
          testName: session.test?.name || 'Unknown Test',
          studentId: session.studentId,
          studentName: student.name,
          studentEmail: student.email,
          department: student.department || 'N/A',
          sinNumber: student.sin_number || 'N/A',
          totalScore: session.totalScore,
          maxScore: session.maxScore,
          percentage: Math.round((session.totalScore / session.maxScore) * 100),
          completedAt: session.completedAt,
          status: session.status,
          type: 'section-based'
        });
      }
    }

    // Format simple test results (exclude hardcoded test data)
    for (const result of simpleResults) {
      // Skip hardcoded test data
      if (result.studentName === 'Test Student' || 
          result.userEmail === 'test@example.com' ||
          result.studentName.includes('Test') ||
          result.userEmail.includes('test@')) {
        console.log(`⚠️  Skipping hardcoded test data: ${result.studentName} - ${result.userEmail}`);
        continue;
      }
      
      allResults.push({
        testId: result.testId,
        testName: result.testName,
        studentId: result.sinNumber || result.userEmail,
        studentName: result.studentName,
        studentEmail: result.userEmail,
        department: result.department,
        sinNumber: result.sinNumber,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        percentage: result.percentage,
        completedAt: result.completedAt,
        status: 'completed',
        type: 'simple'
      });
    }

    // Sort by completion date
    allResults.sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
    
    console.log(`📤 Sending ${allResults.length} total results to frontend`);
    
    // Log sample response data
    if (allResults.length > 0) {
      console.log('🔍 Sample response data:', {
        testId: allResults[0].testId,
        testName: allResults[0].testName,
        studentName: allResults[0].studentName,
        studentEmail: allResults[0].studentEmail,
        department: allResults[0].department,
        sinNumber: allResults[0].sinNumber,
        percentage: allResults[0].percentage
      });
    }

    res.json({
      success: true,
      results: allResults,
      total: allResults.length
    });

  } catch (error) {
    console.error('Get all test results error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get test results'
    });
  }
};

// Download all test results as Excel with detailed questions and responses
exports.downloadAllTestResultsExcel = async (req, res) => {
  try {
    // Get detailed test results with submissions
    const sessionResults = await TestSession.findAll({
      where: { status: ['completed', 'submitted'] },
      include: [{
        model: Test,
        as: 'test',
        attributes: ['testId', 'name']
      }, {
        model: SectionSubmission,
        as: 'submissions',
        include: [{
          model: Section,
          as: 'section',
          include: [{ model: MCQ }]
        }]
      }],
      order: [['completedAt', 'DESC']]
    });

    const simpleResults = await StudentsResults.findAll({
      order: [['completedAt', 'DESC']]
    });

    if (sessionResults.length === 0 && simpleResults.length === 0) {
      // Create empty Excel file with headers
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('No Test Results');
      
      worksheet.columns = [
        { header: 'Message', key: 'message', width: 50 }
      ];
      
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
      worksheet.getRow(1).font.color = { argb: 'FFFFFFFF' };
      
      worksheet.addRow({ message: 'No test results found in the database' });
      worksheet.addRow({ message: 'Please ensure students have completed tests before downloading reports' });
      
      const filename = `No_Test_Results_${new Date().toISOString().split('T')[0]}.xlsx`;
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      
      await workbook.xlsx.write(res);
      res.end();
      return;
    }

    const workbook = new ExcelJS.Workbook();
    
    // Detailed Results Sheet
    const detailSheet = workbook.addWorksheet('Detailed Test Results');
    detailSheet.columns = [
      { header: 'Test Name', key: 'testName', width: 25 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Question No.', key: 'questionNo', width: 12 },
      { header: 'Question Text', key: 'questionText', width: 50 },
      { header: 'Option A', key: 'optionA', width: 20 },
      { header: 'Option B', key: 'optionB', width: 20 },
      { header: 'Option C', key: 'optionC', width: 20 },
      { header: 'Option D', key: 'optionD', width: 20 },
      { header: 'Correct Answer', key: 'correctAnswer', width: 15 },
      { header: 'Student Response', key: 'studentResponse', width: 18 },
      { header: 'Score', key: 'score', width: 8 },
      { header: 'Max Score', key: 'maxScore', width: 10 },
      { header: 'Completed At', key: 'completedAt', width: 20 }
    ];

    // Style header
    detailSheet.getRow(1).font = { bold: true };
    detailSheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
    detailSheet.getRow(1).font.color = { argb: 'FFFFFFFF' };

    // Process session-based results
    for (const session of sessionResults) {
      let student = null;
      
      try {
        // Try LicensedUser first
        student = await LicensedUser.findByPk(session.studentId);
        
        // If not found, try User table
        if (!student) {
          const numericId = parseInt(session.studentId);
          if (!isNaN(numericId)) {
            const user = await User.findByPk(numericId);
            if (user) {
              // Check if there's a corresponding LicensedUser
              const licensedUser = await LicensedUser.findOne({ where: { email: user.email } });
              if (licensedUser) {
                student = licensedUser;
              } else {
                // Create a student object from User data
                student = {
                  name: user.name,
                  email: user.email,
                  department: 'N/A',
                  sin_number: 'N/A'
                };
              }
            }
          }
        }
        
        // If still no student found, try email/sin lookup
        if (!student) {
          student = await LicensedUser.findOne({
            where: {
              [Op.or]: [
                { email: session.studentId },
                { sin_number: session.studentId }
              ]
            }
          });
        }
      } catch (e) {
        console.log('Student lookup error in Excel export:', e.message);
      }
      
      // Skip if no real student data found
      if (!student || !student.name || !student.email) {
        continue;
      }
      
      const testName = session.test?.name || 'Unknown Test';
      
      let questionNo = 1;
      for (const submission of session.submissions || []) {
        const mcqAnswers = JSON.parse(submission.mcqAnswers || '{}');
        
        for (const mcq of submission.section?.MCQs || []) {
          const userAnswer = mcqAnswers[mcq.id];
          const isCorrect = userAnswer === mcq.correctOptionLetter;
          
          const row = detailSheet.addRow({
            testName,
            studentName: student.name,
            email: student.email,
            questionNo: questionNo++,
            questionText: mcq.questionText,
            optionA: mcq.optionA,
            optionB: mcq.optionB,
            optionC: mcq.optionC,
            optionD: mcq.optionD,
            correctAnswer: mcq.correctOptionLetter,
            studentResponse: userAnswer || 'Not Answered',
            score: isCorrect ? 1 : 0,
            maxScore: 1,
            completedAt: new Date(session.completedAt).toLocaleString()
          });

          // Color code responses
          if (isCorrect) {
            row.getCell('score').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
          } else {
            row.getCell('score').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
          }
        }
      }
    }

    // Process simple test results
    for (const result of simpleResults) {
      const answers = JSON.parse(result.answers || '{}');
      
      // Get test questions
      const test = await Test.findByPk(result.testId, {
        include: [{ model: Section, include: [{ model: MCQ }] }]
      });

      let questionNo = 1;
      for (const section of test?.Sections || []) {
        for (const mcq of section.MCQs || []) {
          const userAnswer = answers[mcq.id];
          const isCorrect = userAnswer === mcq.correctOptionLetter;
          
          const row = detailSheet.addRow({
            testName: result.testName,
            studentName: result.studentName,
            email: result.userEmail,
            questionNo: questionNo++,
            questionText: mcq.questionText,
            optionA: mcq.optionA,
            optionB: mcq.optionB,
            optionC: mcq.optionC,
            optionD: mcq.optionD,
            correctAnswer: mcq.correctOptionLetter,
            studentResponse: userAnswer || 'Not Answered',
            score: isCorrect ? 1 : 0,
            maxScore: 1,
            completedAt: new Date(result.completedAt).toLocaleString()
          });

          if (isCorrect) {
            row.getCell('score').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
          } else {
            row.getCell('score').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
          }
        }
      }
    }

    // Summary Sheet
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.columns = [
      { header: 'Test Name', key: 'testName', width: 25 },
      { header: 'Student Name', key: 'studentName', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Total Score', key: 'totalScore', width: 12 },
      { header: 'Max Score', key: 'maxScore', width: 12 },
      { header: 'Percentage', key: 'percentage', width: 12 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Completed At', key: 'completedAt', width: 20 }
    ];

    summarySheet.getRow(1).font = { bold: true };
    summarySheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF70AD47' } };
    summarySheet.getRow(1).font.color = { argb: 'FFFFFFFF' };

    // Add summary data
    for (const session of sessionResults) {
      let student = null;
      
      try {
        // Try LicensedUser first
        student = await LicensedUser.findByPk(session.studentId);
        
        // If not found, try User table
        if (!student) {
          const numericId = parseInt(session.studentId);
          if (!isNaN(numericId)) {
            const user = await User.findByPk(numericId);
            if (user) {
              // Check if there's a corresponding LicensedUser
              const licensedUser = await LicensedUser.findOne({ where: { email: user.email } });
              if (licensedUser) {
                student = licensedUser;
              } else {
                // Create a student object from User data
                student = {
                  name: user.name,
                  email: user.email,
                  department: 'N/A',
                  sin_number: 'N/A'
                };
              }
            }
          }
        }
        
        // If still no student found, try email/sin lookup
        if (!student) {
          student = await LicensedUser.findOne({
            where: {
              [Op.or]: [
                { email: session.studentId },
                { sin_number: session.studentId }
              ]
            }
          });
        }
      } catch (e) {
        console.log('Student lookup error in summary:', e.message);
      }
      
      // Skip if no real student data found
      if (!student || !student.name || !student.email) {
        continue;
      }

      const percentage = Math.round((session.totalScore / session.maxScore) * 100);
      const row = summarySheet.addRow({
        testName: session.test?.name || 'Unknown Test',
        studentName: student.name,
        email: student.email,
        totalScore: session.totalScore,
        maxScore: session.maxScore,
        percentage: `${percentage}%`,
        status: percentage >= 60 ? 'PASS' : 'FAIL',
        completedAt: new Date(session.completedAt).toLocaleString()
      });

      if (percentage >= 60) {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
      } else {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
      }
    }

    for (const result of simpleResults) {
      const row = summarySheet.addRow({
        testName: result.testName,
        studentName: result.studentName,
        email: result.userEmail,
        totalScore: result.totalScore,
        maxScore: result.maxScore,
        percentage: `${result.percentage}%`,
        status: result.percentage >= 60 ? 'PASS' : 'FAIL',
        completedAt: new Date(result.completedAt).toLocaleString()
      });

      if (result.percentage >= 60) {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } };
      } else {
        row.getCell('status').fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF6B6B' } };
      }
    }

    const filename = `Detailed_Test_Results_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();

    console.log(`📊 Detailed Excel report generated`);

  } catch (error) {
    console.error('❌ Error generating detailed Excel report:', error);
    res.status(500).json({ success: false, message: 'Failed to generate Excel report' });
  }
};

module.exports = {
  getTestResult: exports.getTestResult,
  getStudentTestResults: exports.getStudentTestResults,
  getAllTestResults: exports.getAllTestResults,
  downloadAllTestResultsExcel: exports.downloadAllTestResultsExcel
};