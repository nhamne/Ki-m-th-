const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/my-results', authorize('student'), resultController.getMyResults);
router.get('/:id', resultController.getResultById);
router.get('/', authorize('teacher', 'admin'), resultController.getAllResults);
router.get('/exam/:examId/statistics', authorize('teacher', 'admin'), resultController.getExamStatistics);

module.exports = router;
