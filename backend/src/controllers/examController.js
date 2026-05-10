const { Exam, ExamQuestion, QuestionBank, Answer, ExamSession, Class, User } = require('../models');
const { sequelize } = require('../config/database');

// @desc   Get all exams
exports.getAllExams = async (req, res) => {
  try {
    const query = req.user && req.user.role === 'Admin' ? {} : { status: 'Published' };
    const exams = await Exam.findAll({
      where: query,
      include: [
        { model: User, as: 'teacher', attributes: ['fullName'] }
      ],
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json({ status: 'success', data: exams });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get teacher's exams
exports.getMyExams = async (req, res) => {
  try {
    const exams = await Exam.findAll({
      where: { teacherId: req.user.id },
      include: [
        { model: ExamSession, as: 'sessions', include: [{ model: Class, as: 'class', attributes: ['id', 'className'] }] }
      ],
      order: [['createdAt', 'DESC']],
    });
    res.status(200).json({ status: 'success', data: exams });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get exam by id
exports.getExamById = async (req, res) => {
  try {
    const isTeacher = req.user && (req.user.role === 'Teacher' || req.user.role === 'Admin');
    const ansAttrs = isTeacher ? ['id', 'content', 'isCorrect'] : ['id', 'content'];

    const exam = await Exam.findByPk(req.params.id, {
      include: [
        { model: User, as: 'teacher', attributes: ['fullName'] },
        { 
          model: QuestionBank, 
          as: 'questions',
          through: { attributes: ['orderIndex'] },
          include: [{ model: Answer, as: 'answers', attributes: ansAttrs }] 
        }
      ],
    });

    if (!exam) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });
    }

    res.status(200).json({ status: 'success', data: exam });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Create new exam
exports.createExam = async (req, res) => {
  const { title, subject, duration, questions } = req.body;

  try {
    const exam = await Exam.create({
      title,
      subject,
      duration,
      teacherId: req.user.id,
      status: 'Draft',
    });

    if (questions && questions.length > 0) {
      const examQuestions = questions.map((qid, index) => ({
        examId: exam.id,
        questionId: qid,
        orderIndex: index + 1,
      }));
      await ExamQuestion.bulkCreate(examQuestions);
    }

    res.status(201).json({ status: 'success', data: exam });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Create manual exam with typing new questions
exports.createManualExam = async (req, res) => {
  const { title, subject, duration, manualQuestions } = req.body;

  try {
    const exam = await Exam.create({
      title,
      subject,
      duration,
      teacherId: req.user.id,
      status: 'Draft',
    });

    if (manualQuestions && manualQuestions.length > 0) {
      const examQuestions = [];

      for (let i = 0; i < manualQuestions.length; i++) {
        const mq = manualQuestions[i];
        
        // 1. Create Question in QuestionBank
        const question = await QuestionBank.create({
          teacherId: req.user.id,
          content: mq.content,
          type: mq.type,
          level: mq.level,
          subject: subject,
        });

        // 2. Create Answers if MultipleChoice
        if (mq.type === 'MultipleChoice' && mq.answers && mq.answers.length > 0) {
          const answers = mq.answers.map(ans => ({
            questionId: question.id,
            content: ans.content,
            isCorrect: ans.is_correct
          }));
          await Answer.bulkCreate(answers);
        }

        // 3. Prepare ExamQuestion link
        examQuestions.push({
          examId: exam.id,
          questionId: question.id,
          orderIndex: i + 1,
        });
      }
      
      // 4. Link questions to exam
      await ExamQuestion.bulkCreate(examQuestions);
    }

    res.status(201).json({ status: 'success', data: exam });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Create exam from matrix automatically
exports.createMatrixExam = async (req, res) => {
  const { title, subject, duration, matrix } = req.body;
  // matrix is array: [{ level, type, count }]

  try {
    let selectedQuestions = [];

    for (let criteria of matrix) {
      if (!criteria.count || criteria.count <= 0) continue;

      const whereClause = { subject, type: criteria.type, level: criteria.level };
      if (criteria.chapter) {
        whereClause.chapter = criteria.chapter;
      }

      const qCount = await QuestionBank.count({ where: whereClause });

      if (qCount < criteria.count) {
        return res.status(400).json({ 
          status: 'error', 
          message: `Không đủ câu hỏi: ${criteria.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'} - ${criteria.level}. Yêu cầu ${criteria.count}, hiện có ${qCount}` 
        });
      }

      const whereClauseQuery = { subject, type: criteria.type, level: criteria.level };
      if (criteria.chapter) {
        whereClauseQuery.chapter = criteria.chapter;
      }

      const questions = await QuestionBank.findAll({
        where: whereClauseQuery,
        order: [sequelize.literal('NEWID()')],
        limit: criteria.count
      });

      selectedQuestions = selectedQuestions.concat(questions);
    }

    if (selectedQuestions.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Cấu hình ma trận rỗng hoặc bằng 0' });
    }

    const exam = await Exam.create({
      title,
      subject,
      duration,
      teacherId: req.user.id,
      status: 'Draft',
    });

    const examQuestions = selectedQuestions.map((q, idx) => ({
      examId: exam.id,
      questionId: q.id,
      orderIndex: idx + 1,
      // Store matrix config in the first link
      autoGenerateConfig: idx === 0 ? JSON.stringify(matrix) : null
    }));

    await ExamQuestion.bulkCreate(examQuestions);

    res.status(201).json({ status: 'success', data: exam });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Update exam
exports.updateExam = async (req, res) => {
  try {
    const { title, subject, duration, manualQuestions } = req.body;
    let exam = await Exam.findByPk(req.params.id);

    if (!exam) return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });

    await exam.update({ title, subject, duration });

    if (manualQuestions && manualQuestions.length > 0) {
      await ExamQuestion.destroy({ where: { examId: exam.id } });
      const examQuestions = [];

      for (let i = 0; i < manualQuestions.length; i++) {
        const mq = manualQuestions[i];
        let questionId = mq.id; 
        let question = null;

        if (questionId) {
           question = await QuestionBank.findByPk(questionId);
        }

        if (question) {
          await question.update({
            content: mq.content,
            type: mq.type,
            level: mq.level,
            subject: subject
          });
          
          if (mq.type === 'MultipleChoice' && mq.answers) {
             const existingAnswers = await Answer.findAll({ where: { questionId: question.id } });
             const payloadIds = mq.answers.map(a => a.id).filter(id => id);

             for (const eA of existingAnswers) {
               if (!payloadIds.includes(eA.id)) {
                 try {
                   await eA.destroy();
                 } catch(err) { /* FK ignore */ }
               }
             }

             for (const ans of mq.answers) {
               if (ans.id) {
                 await Answer.update({
                   content: ans.content,
                   isCorrect: ans.is_correct || ans.isCorrect
                 }, { where: { id: ans.id } });
               } else {
                 await Answer.create({
                   questionId: question.id,
                   content: ans.content,
                   isCorrect: ans.is_correct || ans.isCorrect
                 });
               }
             }
          }
        } else {
          question = await QuestionBank.create({
            teacherId: req.user.id,
            content: mq.content,
            type: mq.type,
            level: mq.level,
            subject: subject,
          });
          
          if (mq.type === 'MultipleChoice' && mq.answers) {
            const answers = mq.answers.map(ans => ({
              questionId: question.id,
              content: ans.content,
              isCorrect: ans.is_correct || ans.isCorrect
            }));
            await Answer.bulkCreate(answers);
          }
        }

        examQuestions.push({
          examId: exam.id,
          questionId: question.id,
          orderIndex: i + 1,
        });
      }
      
      await ExamQuestion.bulkCreate(examQuestions);
    }

    const updated = await Exam.findByPk(exam.id);
    res.status(200).json({ status: 'success', data: updated });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError' || (error.message && error.message.includes('REFERENCE constraint'))) {
      return res.status(400).json({ status: 'error', message: 'Không thể cập nhật đề thi vì lý do ràng buộc dữ liệu (đã có ca thi hoặc sinh viên đang sử dụng bộ câu hỏi này).' });
    }
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Delete exam
exports.deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });

    // Explicitly check for associated ExamSessions to give a more contextual error
    const associatedSessions = await ExamSession.count({ where: { examId: exam.id } });
    if (associatedSessions > 0) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'Không thể xóa đề thi này vì đang được sử dụng trong ' + associatedSessions + ' ca thi. Vui lòng xóa các ca thi liên quan trước.' 
      });
    }

    await exam.destroy();
    res.status(200).json({ status: 'success', message: 'Đã xóa đề thi' });
  } catch (error) {
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return res.status(400).json({ status: 'error', message: 'Không thể xóa đề thi vì lý do ràng buộc dữ liệu (đã được sử dụng trong hệ thống).' });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Change exam status to publish
exports.publishExam = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id);
    if (!exam) return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });

    exam.status = 'Published';
    await exam.save();

    res.status(200).json({ status: 'success', message: 'Exam published successfully' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get results (not submissions)
exports.getExamResults = async (req, res) => {
  // To be implemented via StudentResult
  res.status(200).json({ status: 'success', data: [] });
};

// @desc   Start taking an exam (creates a session / fetches paper_snapshot)
exports.startExam = async (req, res) => {
  try {
    const exam = await Exam.findByPk(req.params.id, {
      include: [
        { 
          model: QuestionBank, 
          as: 'questions',
          through: { attributes: [] },
          include: [{ model: Answer, as: 'answers', attributes: ['id', 'content'] }] 
        }
      ]
    });

    if (!exam) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });
    }

    // In a real implementation you would check for an active Exam_Session matching the student's class
    // and create a Student_Result if one doesn't exist yet!
    
    res.status(200).json({
      status: 'success',
      data: {
        exam,
      },
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Preview exam from question bank
exports.previewBank = async (req, res) => {
  try {
    const { title, subject, duration, questions } = req.body;
    let selectedQuestions = [];
    if (questions && questions.length > 0) {
      selectedQuestions = await QuestionBank.findAll({
        where: { id: questions },
        include: [{ model: Answer, as: 'answers', attributes: ['id', 'content', 'isCorrect'] }]
      });
      selectedQuestions.sort((a, b) => questions.indexOf(a.id) - questions.indexOf(b.id));
    }
    const mockExam = { id: 'preview', title, subject, duration: duration || 45, status: 'Draft', questions: selectedQuestions };
    res.status(200).json({ status: 'success', data: mockExam });
  } catch(error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Preview manual exam without saving
exports.previewManual = async (req, res) => {
  try {
    const { title, subject, duration, manualQuestions } = req.body;
    const questions = manualQuestions.map((mq, idx) => ({
      id: `preview-q-${idx}`,
      content: mq.content,
      type: mq.type,
      level: mq.level,
      subject: subject,
      answers: mq.answers ? mq.answers.map((a, aidx) => ({
        id: `preview-a-${idx}-${aidx}`,
        content: a.content,
        isCorrect: a.is_correct || a.isCorrect || false
      })) : []
    }));
    const mockExam = { id: 'preview', title, subject, duration: duration || 45, status: 'Draft', questions };
    res.status(200).json({ status: 'success', data: mockExam });
  } catch(error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Preview matrix exam by auto picking
exports.previewMatrix = async (req, res) => {
  try {
    const { title, subject, duration, matrix } = req.body;
    let selectedQuestions = [];
    for (let criteria of matrix) {
      if (!criteria.count || criteria.count <= 0) continue;
      
      const whereClause = { subject, type: criteria.type, level: criteria.level };
      if (criteria.chapter) {
        whereClause.chapter = criteria.chapter;
      }

      const qCount = await QuestionBank.count({ where: whereClause });
      if (qCount < criteria.count) {
        return res.status(400).json({ 
          status: 'error', 
          message: `Không đủ câu hỏi: ${criteria.type === 'MultipleChoice' ? 'Trắc nghiệm' : 'Tự luận'} - ${criteria.level}. Yêu cầu ${criteria.count}, hiện có ${qCount}` 
        });
      }
      
      const whereClauseQuery = { subject, type: criteria.type, level: criteria.level };
      if (criteria.chapter) {
        whereClauseQuery.chapter = criteria.chapter;
      }

      const questions = await QuestionBank.findAll({
        where: whereClauseQuery,
        order: [sequelize.literal('NEWID()')],
        limit: criteria.count,
        include: [{ model: Answer, as: 'answers', attributes: ['id', 'content', 'isCorrect'] }]
      });
      selectedQuestions = selectedQuestions.concat(questions);
    }
    
    if (selectedQuestions.length === 0) {
      return res.status(400).json({ status: 'error', message: 'Cấu hình ma trận rỗng hoặc bằng 0' });
    }
    const mockExam = { id: 'preview', title, subject, duration: duration || 45, status: 'Draft', questions: selectedQuestions };
    res.status(200).json({ status: 'success', data: mockExam });
  } catch(error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
