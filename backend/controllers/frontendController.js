const { FrontendQuestion, FrontendSubmission, Section } = require('../models');
const multer = require('multer');
const path = require('path');

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/frontend-images/'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Create frontend question
const createFrontendQuestion = async (req, res) => {
  try {
    const {
      sectionId,
      problemStatement,
      requirements,
      starterHtml,
      starterCss,
      starterJs,
      marks
    } = req.body;

    // Check if section exists
    const section = await Section.findByPk(sectionId);
    if (!section) {
      return res.status(400).json({
        success: false,
        message: 'Section not found. Please save the test section first before adding frontend questions.',
        error: 'SECTION_NOT_FOUND'
      });
    }

    const referenceImage = req.file ? `/uploads/frontend-images/${req.file.filename}` : null;

    const question = await FrontendQuestion.create({
      sectionId,
      problemStatement,
      referenceImage,
      requirements,
      starterHtml: starterHtml || '<!DOCTYPE html>\\n<html>\\n<head>\\n    <title>Your Project</title>\\n</head>\\n<body>\\n    <h1>Start coding here...</h1>\\n</body>\\n</html>',
      starterCss: starterCss || '/* Add your CSS styles here */\\nbody {\\n    font-family: Arial, sans-serif;\\n    margin: 0;\\n    padding: 20px;\\n}',
      starterJs: starterJs || '// Add your JavaScript code here\\nconsole.log("Hello World!");',
      marks: marks || 10
    });

    res.json({
      success: true,
      message: 'Frontend question created successfully',
      question
    });
  } catch (error) {
    console.error('Error creating frontend question:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create frontend question',
      error: error.message
    });
  }
};

// Get frontend questions by section
const getFrontendQuestionsBySection = async (req, res) => {
  try {
    const { sectionId } = req.params;

    const questions = await FrontendQuestion.findAll({
      where: { sectionId },
      order: [['createdAt', 'ASC']]
    });

    res.json({
      success: true,
      questions
    });
  } catch (error) {
    console.error('Error fetching frontend questions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch frontend questions',
      error: error.message
    });
  }
};

// Submit frontend code
const submitFrontendCode = async (req, res) => {
  try {
    const {
      studentId,
      questionId,
      testSessionId,
      htmlCode,
      cssCode,
      jsCode
    } = req.body;

    // Check if submission already exists
    let submission = await FrontendSubmission.findOne({
      where: { studentId, questionId }
    });

    if (submission) {
      // Update existing submission
      submission = await submission.update({
        htmlCode,
        cssCode,
        jsCode,
        submittedAt: new Date()
      });
    } else {
      // Create new submission
      submission = await FrontendSubmission.create({
        studentId,
        questionId,
        testSessionId,
        htmlCode,
        cssCode,
        jsCode
      });
    }

    res.json({
      success: true,
      message: 'Code submitted successfully',
      submission
    });
  } catch (error) {
    console.error('Error submitting frontend code:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit code',
      error: error.message
    });
  }
};

// Get submission by ID
const getSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;

    const submission = await FrontendSubmission.findByPk(submissionId, {
      include: [{
        model: FrontendQuestion,
        as: 'question'
      }]
    });

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    res.json({
      success: true,
      submission
    });
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submission',
      error: error.message
    });
  }
};

// Get submissions by student and test
const getSubmissionsByStudent = async (req, res) => {
  try {
    const { studentId, testId } = req.params;

    const submissions = await FrontendSubmission.findAll({
      where: { studentId },
      include: [{
        model: FrontendQuestion,
        as: 'question',
        include: [{
          model: Section,
          as: 'section',
          where: testId ? { testId } : {}
        }]
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({
      success: true,
      submissions
    });
  } catch (error) {
    console.error('Error fetching student submissions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch submissions',
      error: error.message
    });
  }
};

// Score submission (admin)
const scoreSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, feedback } = req.body;

    const submission = await FrontendSubmission.findByPk(submissionId);

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    await submission.update({ score, feedback });

    res.json({
      success: true,
      message: 'Submission scored successfully',
      submission
    });
  } catch (error) {
    console.error('Error scoring submission:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to score submission',
      error: error.message
    });
  }
};

// Generate preview HTML
const generatePreview = async (req, res) => {
  try {
    const { htmlCode, cssCode, jsCode } = req.body;

    const previewHtml = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Preview</title>
    <style>
        ${cssCode || ''}
    </style>
</head>
<body>
    ${htmlCode || ''}
    <script>
        ${jsCode || ''}
    </script>
</body>
</html>`;

    res.json({
      success: true,
      previewHtml
    });
  } catch (error) {
    console.error('Error generating preview:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate preview',
      error: error.message
    });
  }
};

module.exports = {
  upload,
  createFrontendQuestion,
  getFrontendQuestionsBySection,
  submitFrontendCode,
  getSubmission,
  getSubmissionsByStudent,
  scoreSubmission,
  generatePreview
};