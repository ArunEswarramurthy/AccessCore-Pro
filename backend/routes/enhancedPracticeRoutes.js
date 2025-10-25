const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const enhancedPracticeController = require('../controllers/enhancedPracticeController');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.xlsx', '.xls'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error('Only Excel files are allowed'), false);
    }
  },
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Admin Routes
router.get('/admin/topics', enhancedPracticeController.getAllTopics);
router.post('/admin/topics', enhancedPracticeController.createTopic);
router.put('/admin/topics/:id', enhancedPracticeController.updateTopic);
router.delete('/admin/topics/:id', enhancedPracticeController.deleteTopic);

router.get('/admin/topics/:topicId/questions', enhancedPracticeController.getTopicQuestions);
router.post('/admin/topics/:topicId/questions', enhancedPracticeController.addQuestion);
router.post('/admin/topics/:topicId/upload', upload.single('file'), enhancedPracticeController.uploadQuestions);
router.put('/admin/questions/:questionId', enhancedPracticeController.updateQuestion);
router.delete('/admin/questions/:questionId', enhancedPracticeController.deleteQuestion);

// Student Routes
router.get('/student/topics', enhancedPracticeController.getStudentTopics);
router.post('/student/topics/:topicId/start', enhancedPracticeController.startPracticeTest);
router.post('/student/submit', enhancedPracticeController.submitPracticeTest);
router.get('/student/:studentId/history', enhancedPracticeController.getPracticeHistory);
router.get('/student/:studentId/analytics', enhancedPracticeController.getPracticeAnalytics);
router.get('/student/results/:resultId', enhancedPracticeController.getPracticeResult);

module.exports = router;