const { CodingQuestion, CodeSubmission, Section, TestSession, User, LicensedUser, sequelize } = require('../models');
const { executeCode, evaluateTestCases, executeWithCustomInput, checkCompilerAvailability } = require('../utils/codeExecutor');

// Dry run code with sample test cases only
exports.dryRunCode = async (req, res) => {
  try {
    const { questionId, code, language } = req.body;

    if (!questionId || !code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: questionId, code, language'
      });
    }

    // Get the coding question
    const question = await CodingQuestion.findByPk(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Coding question not found'
      });
    }

    // Check if language is allowed
    if (!question.allowedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        error: `Language ${language} is not allowed for this question`
      });
    }

    // Run only sample test cases
    const sampleTestCases = question.sampleTestCases || [];
    
    if (sampleTestCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No sample test cases available for dry run'
      });
    }

    const evaluation = await evaluateTestCases(code, language, sampleTestCases, question.timeLimit);
    
    // Check if there were compilation or runtime errors
    const hasErrors = evaluation.results.some(result => result.error && result.error.trim());
    
    if (hasErrors) {
      const firstError = evaluation.results.find(result => result.error);
      return res.json({
        success: false,
        error: firstError.error,
        results: evaluation.results,
        summary: {
          passed: evaluation.totalScore,
          total: evaluation.totalTests,
          percentage: evaluation.percentage
        }
      });
    }

    res.json({
      success: true,
      message: 'Dry run completed',
      results: evaluation.results,
      summary: {
        passed: evaluation.totalScore,
        total: evaluation.totalTests,
        percentage: evaluation.percentage
      }
    });

  } catch (error) {
    console.error('Dry run error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute dry run',
      message: error.message
    });
  }
};

// Submit code for evaluation
exports.submitCode = async (req, res) => {
  const transaction = await sequelize.transaction();
  
  try {
    const { questionId, code, language, studentId, testId } = req.body;

    if (!questionId || !code || !language || !studentId || !testId) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Get the coding question
    const question = await CodingQuestion.findByPk(questionId);
    if (!question) {
      await transaction.rollback();
      return res.status(404).json({
        success: false,
        error: 'Coding question not found'
      });
    }

    // Check if language is allowed
    if (!question.allowedLanguages.includes(language)) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        error: `Language ${language} is not allowed for this question`
      });
    }

    // Check if student already submitted for this question
    const existingSubmission = await CodeSubmission.findOne({
      where: {
        studentId,
        codingQuestionId: questionId,
        testId,
        isDryRun: false
      }
    });

    if (existingSubmission) {
      // Update existing submission
      existingSubmission.code = code;
      existingSubmission.language = language;
      existingSubmission.status = 'running';
      await existingSubmission.save({ transaction });
    }

    // Combine sample and hidden test cases
    const allTestCases = [
      ...(question.sampleTestCases || []),
      ...(question.hiddenTestCases || [])
    ];

    if (allTestCases.length === 0) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        error: 'No test cases available for evaluation'
      });
    }

    // Evaluate code against all test cases
    const evaluation = await evaluateTestCases(code, language, allTestCases, question.timeLimit);
    
    // Calculate proportional score based on passed test cases
    const finalScore = Math.round((evaluation.totalScore / evaluation.totalTests) * question.marks);
    
    // Determine status
    const status = evaluation.percentage === 100 ? 'passed' : 'failed';

    // Get student details for storage
    let student = null;
    try {
      // Try LicensedUser first
      student = await LicensedUser.findByPk(studentId, {
        attributes: ['name', 'email', 'department']
      });
      
      // If not found, try User table
      if (!student) {
        const numericId = parseInt(studentId);
        if (!isNaN(numericId)) {
          student = await User.findByPk(numericId, {
            attributes: ['name', 'email']
          });
        }
      }
      
      // If still not found, try by email
      if (!student && studentId.includes('@')) {
        student = await LicensedUser.findOne({
          where: { email: studentId },
          attributes: ['name', 'email', 'department']
        });
        
        if (!student) {
          student = await User.findOne({
            where: { email: studentId },
            attributes: ['name', 'email']
          });
        }
      }
    } catch (error) {
      console.log('Error finding student:', error.message);
    }

    // Create or update submission with student details
    const submissionData = {
      studentId,
      codingQuestionId: questionId,
      testId,
      code,
      language,
      status,
      testResults: evaluation.results,
      score: finalScore,
      executionTime: evaluation.results.reduce((sum, r) => sum + (r.executionTime || 0), 0) / evaluation.results.length,
      memoryUsed: Math.max(...evaluation.results.map(r => r.memoryUsed || 0)),
      isDryRun: false,
      studentName: student?.name || `Student ${studentId}`,
      studentEmail: student?.email || studentId.includes('@') ? studentId : 'student@example.com',
      studentDepartment: student?.department || 'Computer Science',
      errorMessage: evaluation.results.find(r => r.error)?.error || null
    };

    let submission;
    if (existingSubmission) {
      await existingSubmission.update(submissionData, { transaction });
      submission = existingSubmission;
    } else {
      submission = await CodeSubmission.create(submissionData, { transaction });
    }

    // Update TestSession with coding results
    let testSession = await TestSession.findOne({
      where: { studentId, testId },
      transaction
    });

    if (!testSession) {
      // Create new test session if it doesn't exist
      testSession = await TestSession.create({
        studentId,
        testId,
        totalScore: finalScore,
        maxScore: question.marks,
        status: 'completed',
        startedAt: new Date(),
        completedAt: new Date()
      }, { transaction });
    } else {
      const currentScore = testSession.totalScore || 0;
      const currentMaxScore = testSession.maxScore || 0;
      
      await testSession.update({
        totalScore: currentScore + finalScore,
        maxScore: currentMaxScore + question.marks,
        status: 'completed',
        completedAt: new Date()
      }, { transaction });
    }

    await transaction.commit();

    const percentage = Math.round((evaluation.totalScore / evaluation.totalTests) * 100);
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B+';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 50) grade = 'C';
    else if (percentage >= 40) grade = 'D';

    res.json({
      success: true,
      message: 'Code submitted and evaluated successfully',
      submissionId: submission.id,
      status,
      score: finalScore,
      maxScore: question.marks,
      summary: {
        passed: evaluation.totalScore,
        total: evaluation.totalTests,
        percentage: percentage
      },
      results: evaluation.results,
      detailedResults: {
        submissionId: submission.id,
        questionName: question.title || `Problem ${questionId}`,
        problemStatement: question.problemStatement,
        language,
        testCasesPassed: evaluation.totalScore,
        totalTestCases: evaluation.totalTests,
        score: finalScore,
        maxScore: question.marks,
        percentage: percentage,
        grade: grade,
        executionTime: submissionData.executionTime,
        memoryUsed: submissionData.memoryUsed,
        userCode: code,
        testResults: evaluation.results.map((result, index) => ({
          testCaseNumber: index + 1,
          input: result.input || '',
          expectedOutput: result.expectedOutput || '',
          actualOutput: result.actualOutput || '',
          passed: result.passed || false,
          error: result.error || null,
          executionTime: result.executionTime || 0,
          status: result.passed ? 'PASS' : 'FAIL'
        })),
        submittedAt: new Date().toISOString(),
        compilationError: status === 'compilation_error',
        runtimeError: status === 'runtime_error',
        errorMessage: submissionData.errorMessage
      }
    });

  } catch (error) {
    await transaction.rollback();
    console.error('Code submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit and evaluate code',
      message: error.message
    });
  }
};

// Get submission results
exports.getSubmissionResults = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await CodeSubmission.findByPk(submissionId, {
      include: [{
        model: CodingQuestion,
        as: 'codingQuestion',
        attributes: ['problemStatement', 'marks', 'sampleTestCases']
      }]
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        error: 'Submission not found'
      });
    }

    res.json({
      success: true,
      submission: {
        id: submission.id,
        code: submission.code,
        language: submission.language,
        status: submission.status,
        score: submission.score,
        testResults: submission.testResults,
        executionTime: submission.executionTime,
        memoryUsed: submission.memoryUsed,
        errorMessage: submission.errorMessage,
        createdAt: submission.createdAt,
        question: submission.codingQuestion
      }
    });

  } catch (error) {
    console.error('Get submission results error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get submission results',
      message: error.message
    });
  }
};

// Get student submissions for a test
exports.getStudentSubmissions = async (req, res) => {
  try {
    const { testId, studentId } = req.params;

    const submissions = await CodeSubmission.findAll({
      where: {
        testId,
        studentId,
        isDryRun: false
      },
      include: [{
        model: CodingQuestion,
        as: 'codingQuestion',
        attributes: ['problemStatement', 'marks']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      submissions: submissions.map(sub => ({
        id: sub.id,
        questionId: sub.codingQuestionId,
        language: sub.language,
        status: sub.status,
        score: sub.score,
        createdAt: sub.createdAt,
        question: sub.codingQuestion
      }))
    });

  } catch (error) {
    console.error('Get student submissions error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get student submissions',
      message: error.message
    });
  }
};

// Execute code with custom input (for dry run with custom input)
exports.executeCustom = async (req, res) => {
  try {
    const { code, language, customInput } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: code, language'
      });
    }

    const result = await executeWithCustomInput(code, language, customInput || '', 10000);

    res.json({
      success: true,
      result: {
        output: result.output,
        error: result.error,
        executionTime: result.executionTime,
        success: result.success,
        compilerError: result.compilerError,
        runtimeError: result.runtimeError,
        compilationError: result.compilationError,
        syntaxError: result.syntaxError
      }
    });

  } catch (error) {
    console.error('Custom execution error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute code with custom input',
      message: error.message
    });
  }
};

// Submit solution (similar to dry run but for final submission)
exports.submitSolution = async (req, res) => {
  try {
    const { questionId, code, language } = req.body;

    if (!questionId || !code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: questionId, code, language'
      });
    }

    // Get the coding question
    const question = await CodingQuestion.findByPk(questionId);
    if (!question) {
      return res.status(404).json({
        success: false,
        error: 'Coding question not found'
      });
    }

    // Check if language is allowed
    if (!question.allowedLanguages.includes(language)) {
      return res.status(400).json({
        success: false,
        error: `Language ${language} is not allowed for this question`
      });
    }

    // Run against all available test cases (sample + hidden if available)
    const allTestCases = [
      ...(question.sampleTestCases || []),
      ...(question.hiddenTestCases || [])
    ];
    
    if (allTestCases.length === 0) {
      // Fallback to sample test cases only
      const sampleTestCases = question.sampleTestCases || [];
      if (sampleTestCases.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No test cases available for evaluation'
        });
      }
      allTestCases.push(...sampleTestCases);
    }

    const evaluation = await evaluateTestCases(code, language, allTestCases, question.timeLimit);
    
    // Check if there were compilation or runtime errors
    const hasErrors = evaluation.results.some(result => result.error && result.error.trim());
    
    if (hasErrors) {
      const firstError = evaluation.results.find(result => result.error);
      return res.json({
        success: false,
        error: firstError.error,
        results: evaluation.results,
        summary: {
          passed: evaluation.totalScore,
          total: evaluation.totalTests,
          percentage: evaluation.percentage
        }
      });
    }

    const finalScore = Math.round((evaluation.totalScore / evaluation.totalTests) * (question.marks || 10));
    const percentage = Math.round((evaluation.totalScore / evaluation.totalTests) * 100);
    
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B+';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 50) grade = 'C';
    else if (percentage >= 40) grade = 'D';

    res.json({
      success: true,
      message: 'Solution submitted and evaluated',
      results: evaluation.results,
      summary: {
        passed: evaluation.totalScore,
        total: evaluation.totalTests,
        percentage: percentage
      },
      score: finalScore,
      maxScore: question.marks || 10,
      grade: grade,
      detailedResults: {
        questionName: question.title || `Problem ${questionId}`,
        problemStatement: question.problemStatement,
        language,
        testCasesPassed: evaluation.totalScore,
        totalTestCases: evaluation.totalTests,
        score: finalScore,
        maxScore: question.marks || 10,
        percentage: percentage,
        grade: grade,
        testResults: evaluation.results.map((result, index) => ({
          testCaseNumber: index + 1,
          input: result.input || '',
          expectedOutput: result.expectedOutput || '',
          actualOutput: result.actualOutput || '',
          passed: result.passed || false,
          error: result.error || null,
          executionTime: result.executionTime || 0,
          status: result.passed ? 'PASS' : 'FAIL'
        }))
      }
    });

  } catch (error) {
    console.error('Submit solution error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit solution',
      message: error.message
    });
  }
};

// AI Practice dry run - handles AI-generated questions without database lookup
exports.aiPracticeDryRun = async (req, res) => {
  try {
    const { questionId, code, language, sampleTestCases, hiddenTestCases } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: code, language'
      });
    }

    // Use provided test cases from AI-generated question
    const testCases = sampleTestCases || [];
    
    if (testCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No test cases available for dry run'
      });
    }

    const evaluation = await evaluateTestCases(code, language, testCases, 10000);
    
    // Check if there were compilation or runtime errors
    const hasErrors = evaluation.results.some(result => result.error && result.error.trim());
    
    if (hasErrors) {
      const firstError = evaluation.results.find(result => result.error);
      return res.json({
        success: false,
        error: firstError.error,
        results: evaluation.results,
        summary: {
          passed: evaluation.totalScore,
          total: evaluation.totalTests,
          percentage: evaluation.percentage
        }
      });
    }

    res.json({
      success: true,
      message: 'Dry run completed',
      results: evaluation.results,
      summary: {
        passed: evaluation.totalScore,
        total: evaluation.totalTests,
        percentage: evaluation.percentage
      }
    });

  } catch (error) {
    console.error('AI Practice dry run error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to execute dry run',
      message: error.message
    });
  }
};

// AI Practice submit solution - handles AI-generated questions
exports.aiPracticeSubmitSolution = async (req, res) => {
  try {
    const { questionId, code, language, sampleTestCases, hiddenTestCases, marks } = req.body;

    if (!code || !language) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: code, language'
      });
    }

    // Combine sample and hidden test cases
    const allTestCases = [
      ...(sampleTestCases || []),
      ...(hiddenTestCases || [])
    ];
    
    if (allTestCases.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No test cases available for evaluation'
      });
    }

    const evaluation = await evaluateTestCases(code, language, allTestCases, 10000);
    
    // Check if there were compilation or runtime errors
    const hasErrors = evaluation.results.some(result => result.error && result.error.trim());
    
    if (hasErrors) {
      const firstError = evaluation.results.find(result => result.error);
      return res.json({
        success: false,
        error: firstError.error,
        results: evaluation.results,
        summary: {
          passed: evaluation.totalScore,
          total: evaluation.totalTests,
          percentage: evaluation.percentage
        }
      });
    }

    const questionMarks = marks || 10;
    const finalScore = Math.round((evaluation.totalScore / evaluation.totalTests) * questionMarks);
    const percentage = Math.round((evaluation.totalScore / evaluation.totalTests) * 100);
    
    let grade = 'F';
    if (percentage >= 90) grade = 'A+';
    else if (percentage >= 80) grade = 'A';
    else if (percentage >= 70) grade = 'B+';
    else if (percentage >= 60) grade = 'B';
    else if (percentage >= 50) grade = 'C';
    else if (percentage >= 40) grade = 'D';

    res.json({
      success: true,
      message: 'Solution submitted and evaluated',
      submissionId: Date.now(),
      results: evaluation.results,
      summary: {
        passed: evaluation.totalScore,
        total: evaluation.totalTests,
        percentage: percentage
      },
      score: finalScore,
      maxScore: questionMarks,
      grade: grade,
      detailedResults: {
        questionName: `AI Practice Problem ${questionId}`,
        language,
        testCasesPassed: evaluation.totalScore,
        totalTestCases: evaluation.totalTests,
        score: finalScore,
        maxScore: questionMarks,
        percentage: percentage,
        grade: grade,
        executionTime: evaluation.results.reduce((sum, r) => sum + (r.executionTime || 0), 0) / evaluation.results.length,
        memoryUsed: Math.max(...evaluation.results.map(r => r.memoryUsed || 0)),
        testResults: evaluation.results.map((result, index) => ({
          testCaseNumber: index + 1,
          input: result.input || '',
          expectedOutput: result.expectedOutput || '',
          actualOutput: result.actualOutput || '',
          passed: result.passed || false,
          error: result.error || null,
          executionTime: result.executionTime || 0,
          status: result.passed ? 'PASS' : 'FAIL'
        }))
      }
    });

  } catch (error) {
    console.error('AI Practice submit solution error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit solution',
      message: error.message
    });
  }
};

// Check compiler availability
exports.checkCompilers = async (req, res) => {
  try {
    const languages = ['java', 'python3', 'cpp', 'c'];
    const results = {};

    for (const lang of languages) {
      const check = await checkCompilerAvailability(lang);
      results[lang] = check;
    }

    res.json({
      success: true,
      compilers: results
    });

  } catch (error) {
    console.error('Compiler check error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check compiler availability',
      message: error.message
    });
  }
};