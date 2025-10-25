const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamificationController');
const { authenticateUser } = require('../middlewares/authMiddleware');

// Admin Routes
router.post('/admin/badges', authenticateUser, gamificationController.createBadge);

// Public Routes
router.get('/badges', gamificationController.getAllBadges);
router.get('/leaderboard', gamificationController.getLeaderboard);

// Student Routes
router.get('/my-badges', authenticateUser, gamificationController.getStudentBadges);
router.get('/my-stats', authenticateUser, gamificationController.getStudentStats);

module.exports = router;