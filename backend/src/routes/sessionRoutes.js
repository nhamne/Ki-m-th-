const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/student', authorize('student'), sessionController.getStudentSessions);
router.get('/:id/start', authorize('student'), sessionController.startSession);
router.patch('/:id/violation', authorize('student'), sessionController.recordViolation);
router.post('/', authorize('teacher', 'admin'), sessionController.createSession);
router.get('/:id/monitor', authorize('teacher', 'admin'), sessionController.getMonitorData);
router.put('/:id', authorize('teacher', 'admin'), sessionController.updateSession);
router.delete('/:id', authorize('teacher', 'admin'), sessionController.deleteSession);

module.exports = router;
