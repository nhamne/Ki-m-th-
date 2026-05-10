const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

// Student: submit an exam
router.post('/', authorize('student'), submissionController.submitExam);
router.get('/my-submissions', authorize('student'), submissionController.getMySubmissions);
router.get('/:id', submissionController.getSubmissionById);

// Teacher/Admin: view all submissions
router.get('/', authorize('teacher', 'admin'), submissionController.getAllSubmissions);
router.patch('/:id/grade', authorize('teacher', 'admin'), submissionController.gradeSubmission);

module.exports = router;
