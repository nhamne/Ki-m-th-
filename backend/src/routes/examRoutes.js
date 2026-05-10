const express = require('express');
const router = express.Router();
const examController = require('../controllers/examController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

// Teacher/Admin routes
router.post('/', authorize('teacher', 'admin'), examController.createExam);
router.post('/manual', authorize('teacher', 'admin'), examController.createManualExam);
router.post('/matrix', authorize('teacher', 'admin'), examController.createMatrixExam);
router.post('/preview/bank', authorize('teacher', 'admin'), examController.previewBank);
router.post('/preview/manual', authorize('teacher', 'admin'), examController.previewManual);
router.post('/preview/matrix', authorize('teacher', 'admin'), examController.previewMatrix);
router.put('/:id', authorize('teacher', 'admin'), examController.updateExam);
router.delete('/:id', authorize('teacher', 'admin'), examController.deleteExam);
router.patch('/:id/publish', authorize('teacher', 'admin'), examController.publishExam);
router.get('/my-exams', authorize('teacher', 'admin'), examController.getMyExams);
router.get('/:id/results', authorize('teacher', 'admin'), examController.getExamResults);

// Student routes
router.get('/', examController.getAllExams);
router.get('/:id', examController.getExamById);
router.get('/:id/start', authorize('student'), examController.startExam);

module.exports = router;
