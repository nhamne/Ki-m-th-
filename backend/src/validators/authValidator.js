const { body } = require('express-validator');
const validate = require('../middlewares/validateMiddleware');

exports.validateRegister = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('fullName').trim().notEmpty().withMessage('Full name is required'),
  body('role').optional().isIn(['Student', 'Teacher', 'Admin', 'student', 'teacher', 'admin']).withMessage('Invalid role'),
  validate,
];

exports.validateLogin = [
  body('username').trim().notEmpty().withMessage('Username is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate,
];
