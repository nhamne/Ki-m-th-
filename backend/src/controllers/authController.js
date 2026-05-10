const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { User } = require('../models');

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const userPublicFields = ['id', 'fullName', 'email', 'role', 'avatar', 'studentId', 'isActive', 'phone'];

// @desc   Register
exports.register = async (req, res) => {
  const { fullName, username, password, role, classId } = req.body;

  const existing = await User.findOne({ where: { username } });
  if (existing) {
    return res.status(409).json({ status: 'fail', message: 'Tên đăng nhập đã tồn tại' });
  }

  // Backend expects 'Student', 'Teacher', 'Admin'
  const formattedRole = role ? role.charAt(0).toUpperCase() + role.slice(1).toLowerCase() : 'Student';

  const user = await User.create({
    fullName,
    username,
    password,
    role: formattedRole,
    classId: classId || null
  });

  const token = generateToken(user.id);

  res.status(201).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role.toLowerCase(),
      },
    },
  });
};

// @desc   Login
exports.login = async (req, res) => {
  const { username, password } = req.body;
  const { Class } = require('../models');

  const user = await User.findOne({
    where: { username },
    include: [{ model: Class, as: 'class', attributes: ['id', 'className'] }]
  });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ status: 'fail', message: 'Tài khoản hoặc mật khẩu không chính xác' });
  }

  // Not checking isActive for now unless we add it correctly to User table
  // (In db.sql there is no isActive column on Users table)

  const token = generateToken(user.id);

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role.toLowerCase(),
        class: user.class || null
      },
    },
  });
};

// @desc   Get current user
exports.getMe = async (req, res) => {
  const user = req.user.toJSON();
  user.role = user.role.toLowerCase();
  res.status(200).json({ status: 'success', data: { user } });
};

// @desc   Logout
exports.logout = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};

// @desc   Change password
exports.changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findByPk(req.user.id);

  if (!(await user.matchPassword(currentPassword))) {
    return res.status(400).json({ status: 'fail', message: 'Current password is incorrect' });
  }

  await user.update({ password: newPassword });
  res.status(200).json({ status: 'success', message: 'Password changed successfully' });
};

// @desc   Forgot password
exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email } });
  if (!user) {
    return res.status(404).json({ status: 'fail', message: 'No user found with that email' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  await user.update({
    passwordResetToken: hashedToken,
    passwordResetExpires: new Date(Date.now() + 10 * 60 * 1000),
  });

  // TODO: Send email
  res.status(200).json({
    status: 'success',
    message: 'Password reset link sent to email',
    resetToken: token, // Remove in production
  });
};

// @desc   Reset password
exports.resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    where: {
      passwordResetToken: hashedToken,
    },
  });

  if (!user || !user.passwordResetExpires || user.passwordResetExpires < new Date()) {
    return res.status(400).json({ status: 'fail', message: 'Token is invalid or has expired' });
  }

  await user.update({
    password: req.body.password,
    passwordResetToken: null,
    passwordResetExpires: null,
  });

  const jwtToken = generateToken(user.id);
  res.status(200).json({ status: 'success', token: jwtToken });
};

// @desc   Refresh token (placeholder)
exports.refreshToken = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Refresh token endpoint' });
};
