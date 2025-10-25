const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { authenticateUser } = require('../middlewares/authMiddleware');

// Admin Routes
router.post('/admin/courses', authenticateUser, courseController.createCourse);
router.get('/admin/courses', authenticateUser, courseController.getAllCourses);
router.put('/admin/courses/:id', authenticateUser, courseController.updateCourse);
router.delete('/admin/courses/:id', authenticateUser, courseController.deleteCourse);

// Module Management
router.post('/admin/courses/:courseId/modules', authenticateUser, courseController.addModule);

// Content Management
router.post('/admin/modules/:moduleId/content', authenticateUser, courseController.addContent);

// Admin Comments
router.post('/admin/comments/:commentId/reply', authenticateUser, courseController.replyToComment);

// Analytics
router.get('/admin/courses/:courseId/analytics', authenticateUser, courseController.getCourseAnalytics);
router.get('/admin/courses/:courseId/enrollments', authenticateUser, courseController.getCourseEnrollments);
router.get('/admin/dashboard/stats', authenticateUser, courseController.getDashboardStats);

// Course Management
router.post('/admin/courses/:id/duplicate', authenticateUser, courseController.duplicateCourse);

// Student Routes
router.get('/courses', courseController.getPublishedCourses);
router.post('/courses/:courseId/enroll', authenticateUser, courseController.enrollCourse);
router.get('/my-courses', authenticateUser, courseController.getEnrolledCourses);

// Progress Tracking
router.post('/content/:contentId/complete', authenticateUser, courseController.markContentComplete);
router.post('/content/:contentId/bookmark', authenticateUser, courseController.toggleBookmark);

// Comments and Discussions
router.post('/content/:contentId/comments', authenticateUser, courseController.addComment);
router.get('/content/:contentId/comments', courseController.getContentComments);

// Module Completion Check
router.get('/module/:moduleId/completion/:enrollmentId', courseController.checkModuleCompletion);

// Leaderboard
const leaderboardController = require('../controllers/courseLeaderboardController');
router.get('/leaderboard', leaderboardController.getCourseLeaderboard);
router.get('/my-points', authenticateUser, leaderboardController.getStudentPoints);

// Course Recommendations
router.get('/recommendations', authenticateUser, courseController.getCourseRecommendations);

module.exports = router;