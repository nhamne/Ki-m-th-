const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/teacher', authorize('teacher', 'admin'), dashboardController.getTeacherStats);
router.get('/student', authorize('student'), dashboardController.getStudentStats);

module.exports = router;
