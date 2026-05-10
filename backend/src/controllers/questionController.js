const { QuestionBank, Answer, User } = require('../models');

// @desc   Get all questions
exports.getAllQuestions = async (req, res) => {
  try {
    const questions = await QuestionBank.findAll({
      include: [{ model: Answer, as: 'answers' }, { model: User, as: 'teacher', attributes: ['fullName'] }],
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json({ status: 'success', data: questions });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get question by ID
exports.getQuestionById = async (req, res) => {
  try {
    const question = await QuestionBank.findByPk(req.params.id, {
      include: [{ model: Answer, as: 'answers' }, { model: User, as: 'teacher', attributes: ['fullName'] }],
    });
    if (!question) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy câu hỏi' });
    }
    res.status(200).json({ status: 'success', data: question });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Create new question
exports.createQuestion = async (req, res) => {
  const { content, type, level, subject, chapter, answers } = req.body;
  
  if (type === 'MultipleChoice' && (!answers || answers.length === 0)) {
    return res.status(400).json({ status: 'fail', message: 'Phải có ít nhất một đáp án cho câu hỏi trắc nghiệm' });
  }

  try {
    const question = await QuestionBank.create({
      content,
      type,
      level,
      subject,
      chapter,
      teacherId: req.user.id,
    });

    // Create answers
    if (answers && answers.length > 0) {
      const answersData = answers.map((ans) => ({
        questionId: question.id,
        content: ans.content,
        isCorrect: ans.isCorrect || false,
      }));
      await Answer.bulkCreate(answersData);
    }

    const newQuestion = await QuestionBank.findByPk(question.id, { include: ['answers'] });
    res.status(201).json({ status: 'success', data: newQuestion });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Update question
exports.updateQuestion = async (req, res) => {
  try {
    const { content, type, level, subject, chapter, answers } = req.body;
    let question = await QuestionBank.findByPk(req.params.id);

    if (!question) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy câu hỏi' });
    }

    if (question.teacherId !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền sửa câu hỏi này' });
    }

    await question.update({ content, type, level, subject, chapter });

    if (answers && answers.length > 0) {
      await Answer.destroy({ where: { questionId: question.id } });
      const answersData = answers.map((ans) => ({
        questionId: question.id,
        content: ans.content,
        isCorrect: ans.isCorrect || false,
      }));
      await Answer.bulkCreate(answersData);
    }

    const updated = await QuestionBank.findByPk(question.id, { include: ['answers'] });
    res.status(200).json({ status: 'success', data: updated });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError' || (error.message && error.message.includes('REFERENCE constraint'))) {
      return res.status(400).json({ 
        status: 'fail', 
        message: 'Không thể chỉnh sửa danh sách đáp án vì câu hỏi này đã có sinh viên làm bài (liên kết dữ liệu).' 
      });
    }
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Delete question
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await QuestionBank.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy câu hỏi' });
    }

    if (question.teacherId !== req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền xóa câu hỏi này' });
    }

    // Answers will be cascade deleted if setup correctly, but let's be safe
    await Answer.destroy({ where: { questionId: question.id } });
    await question.destroy();

    res.status(200).json({ status: 'success', message: 'Đã xóa câu hỏi' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError' || (error.message && error.message.includes('REFERENCE constraint'))) {
      return res.status(400).json({ 
        status: 'fail', 
        message: 'Không thể xóa câu hỏi này vì nó đã được gán vào đề thi hoặc đã có sinh viên làm bài.' 
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};
