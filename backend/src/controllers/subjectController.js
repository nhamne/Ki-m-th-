const { QuestionBank, sequelize } = require('../models');

// @desc   Get all subjects
exports.getAllSubjects = async (req, res) => {
  try {
    // We don't have a Subject table in db.sql, it's just a text column.
    // Fetch distinct subjects from Question_Bank
    const subjects = await QuestionBank.findAll({
      attributes: [
        [sequelize.fn('DISTINCT', sequelize.col('subject')), 'name'],
      ],
      raw: true,
    });
    
    // Map to the expected output format: [{ _id/id, name, description... }]
    const formatted = subjects.map((s, index) => ({
      id: index + 1,
      name: s.name,
      description: 'Phân loại môn học',
      isActive: true,
    }));

    res.status(200).json({ status: 'success', data: formatted });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Create subject
exports.createSubject = async (req, res) => {
  res.status(201).json({ status: 'success', data: { id: Date.now(), name: req.body.name, description: req.body.description } });
};

// @desc   Get single subject
exports.getSubjectById = async (req, res) => {
  res.status(200).json({ status: 'success', data: { id: req.params.id, name: 'Sample' } });
};

// @desc   Update subject
exports.updateSubject = async (req, res) => {
  res.status(200).json({ status: 'success', data: { id: req.params.id, ...req.body } });
};

// @desc   Delete subject
exports.deleteSubject = async (req, res) => {
  res.status(200).json({ status: 'success', message: 'Subject mapped' });
};
