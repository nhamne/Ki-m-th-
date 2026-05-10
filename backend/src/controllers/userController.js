const { User, Class } = require('../models');

// @desc   Get all users
exports.getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const whereClause = role ? { role } : {};

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      include: [{ model: Class, as: 'class', attributes: ['id', 'className'] }],
    });

    res.status(200).json({ status: 'success', data: users });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get single user
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Class, as: 'class', attributes: ['id', 'className'] }],
    });

    if (!user) return res.status(404).json({ status: 'fail', message: 'User not found' });

    res.status(200).json({ status: 'success', data: user });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Update user
exports.updateUser = async (req, res) => {
  try {
    const { fullName, username, role, classId } = req.body;
    let user = await User.findByPk(req.params.id);

    if (!user) return res.status(404).json({ status: 'fail', message: 'User not found' });

    if (username && username !== user.username) {
      const existing = await User.findOne({ where: { username } });
      if (existing) {
        return res.status(400).json({ status: 'fail', message: 'Username already in use' });
      }
    }

    await user.update({
      fullName: fullName || user.fullName,
      username: username || user.username,
      role: role || user.role,
      classId: classId !== undefined ? classId : user.classId,
    });

    const updated = await User.findByPk(user.id, { attributes: { exclude: ['password'] } });
    res.status(200).json({ status: 'success', data: updated });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Delete user
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) return res.status(404).json({ status: 'fail', message: 'User not found' });

    await user.destroy();
    res.status(200).json({ status: 'success', message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

exports.toggleActivate = async (req, res) => {
  // Database currently doesn't have an isActive field in Users table so we ignore this
  res.status(200).json({ status: 'success', message: 'Account status mocked toggled' });
};
