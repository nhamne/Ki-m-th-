const express = require('express');
const router = express.Router();
const { Class } = require('../models');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', async (req, res) => {
  try {
    const classes = await Class.findAll();
    res.json({ status: 'success', data: classes });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;
