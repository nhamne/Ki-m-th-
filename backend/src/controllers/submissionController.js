const { StudentResult, StudentAnswer, ExamSession, Exam, QuestionBank, Answer } = require('../models');
const { sequelize } = require('../config/database');

// @desc   Submit answers (replaces Submission creation)
exports.submitExam = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { sessionId, answers } = req.body; // array of { questionId, selectedAnswerId }

    // 1. Fetch Session
    const session = await ExamSession.findByPk(sessionId, { transaction: t });
    if (!session) {
      await t.rollback();
      return res.status(404).json({ status: 'fail', message: 'Ca thi không tồn tại' });
    }

    // 2. Locate or Create StudentResult
    let result = await StudentResult.findOne({
      where: { sessionId, studentId: req.user.id },
      transaction: t
    });

    const formatSqlDate = (dt) => {
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      const hh = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');
      const ss = String(dt.getSeconds()).padStart(2, '0');
      return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
    };

    if (!result) {
      // Typically, startExam creates it. But if not, we create here
      result = await StudentResult.create({
        sessionId,
        studentId: req.user.id,
        paperSnapshot: JSON.stringify([]), // Not keeping track of snapshot in this basic implementation
        startTime: StudentResult.sequelize.literal(`'${formatSqlDate(new Date())}'`),
        status: 'Submitted',
        submitTime: StudentResult.sequelize.literal(`'${formatSqlDate(new Date())}'`)
      }, { transaction: t });
    } else {
      if (result.status === 'Submitted') {
        await t.rollback();
        return res.status(400).json({ status: 'fail', message: 'Bạn đã nộp bài rồi!' });
      }
      result.status = 'Submitted';
      result.submitTime = StudentResult.sequelize.literal(`'${formatSqlDate(new Date())}'`);
    }

    // 3. Score calculation logic
    let correctCount = 0;
    let totalScore = 0;

    // Fetch all exam questions and their correct answers
    const questions = await QuestionBank.findAll({
      include: [
        { model: Exam, as: 'exams', where: { id: session.examId } },
        { model: Answer, as: 'answers', where: { isCorrect: true }, required: false }
      ],
      transaction: t,
    });

    const questionMap = {};
    let hasEssay = false;
    const questionIds = [];
    questions.forEach((q) => {
      questionIds.push(q.id);
      const correctAns = q.answers[0];
      questionMap[q.id] = {
        correctAnswerId: correctAns ? correctAns.id : null,
        type: q.type,
      };
      if (q.type === 'Essay') hasEssay = true;
    });

    // Lưu paper snapshot đúng là danh sách question IDs
    result.paperSnapshot = JSON.stringify(questionIds);

    // 4. Save answers and calculate
    if (answers && answers.length > 0) {
      const studentAnswers = answers.map((ans) => {
        const qInfo = questionMap[ans.questionId];
        // Chỉ đếm đúng cho câu trắc nghiệm (MultipleChoice)
        const isCorrect = qInfo?.type === 'MultipleChoice' && qInfo?.correctAnswerId === ans.selectedAnswerId;
        if (isCorrect) correctCount++;

        return {
          studentId: req.user.id,
          sessionId: sessionId,
          questionId: ans.questionId,
          selectedAnswerId: ans.selectedAnswerId,
          textAnswer: ans.textAnswer || null,
        };
      });

      await StudentAnswer.destroy({ where: { studentId: req.user.id, sessionId }, transaction: t });
      await StudentAnswer.bulkCreate(studentAnswers, { transaction: t });
    }

    // Assign points out of 10.0
    const totalQuestions = questions.length;
    const mcQuestions = questions.filter(q => q.type === 'MultipleChoice').length;
    if (hasEssay) {
      totalScore = -1; // Chờ chấm tự luận
    } else if (mcQuestions > 0) {
      totalScore = parseFloat(((correctCount / mcQuestions) * 10).toFixed(2));
    } else {
      totalScore = 0;
    }

    result.correctCount = correctCount;
    result.score = totalScore;
    await result.save({ transaction: t });

    await t.commit();

    const io = req.app.get('io');
    if (io && session.teacherId) {
      io.to(`teacher_${session.teacherId}`).emit('new_submission', {
        message: `Học sinh ${req.user.fullName} vừa nộp bài cho ca thi ${session.sessionName}`,
        sessionId: session.id,
        studentId: req.user.id,
        resultId: result.id,
        score: totalScore
      });
    }

    res.status(201).json({ status: 'success', data: { score: totalScore, correctCount, totalQuestions } });
  } catch (error) {
    if (t) await t.rollback();
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Get my submissions
exports.getMySubmissions = async (req, res) => {
  try {
    const results = await StudentResult.findAll({
      where: { studentId: req.user.id },
      include: [
        { model: ExamSession, as: 'session', include: ['exam'] }
      ],
      order: [['submitTime', 'DESC']],
    });
    res.status(200).json({ status: 'success', data: results });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get submission by id
exports.getSubmissionById = async (req, res) => {
  try {
    const { StudentResult, ExamSession, Exam, QuestionBank, StudentAnswer, Answer } = require('../models');

    const result = await StudentResult.findByPk(req.params.id, {
      include: [
        {
          model: ExamSession,
          as: 'session',
          include: [{ model: Exam, as: 'exam' }]
        }
      ],
    });

    if (!result) return res.status(404).json({ status: 'fail', message: 'Result not found' });

    const studentAnswers = await StudentAnswer.findAll({
      where: {
        sessionId: result.sessionId,
        studentId: result.studentId
      }
    });

    // Parse paperSnapshot - supports 2 formats:
    // 1. Array of IDs: [1, 2, 3]
    // 2. Array of objects: [{q_id: 1, answers: [...]}, ...]
    let questionIds = [];
    try {
      const snapshot = JSON.parse(result.paperSnapshot);
      if (Array.isArray(snapshot) && snapshot.length > 0) {
        if (typeof snapshot[0] === 'number') {
          questionIds = snapshot;
        } else if (typeof snapshot[0] === 'object' && snapshot[0] !== null) {
          // Could be {q_id: 1} or just numbers stored as strings
          if (snapshot[0].q_id !== undefined) {
            questionIds = snapshot.map(s => s.q_id);
          }
        }
      }
    } catch(e) {}

    // Fallback: get all questions from the exam if snapshot is empty/unparseable
    if (questionIds.length === 0 && result.session?.exam?.id) {
      const examWithQ = await Exam.findByPk(result.session.exam.id, {
        include: [{ model: QuestionBank, as: 'questions', through: { attributes: [] }, attributes: ['id'] }]
      });
      if (examWithQ && examWithQ.questions) {
        questionIds = examWithQ.questions.map(q => q.id);
      }
    }

    let questions = [];
    if (questionIds.length > 0) {
      questions = await QuestionBank.findAll({
        where: { id: questionIds },
        attributes: ['id', 'content', 'type', 'level'],
        include: [{ model: Answer, as: 'answers', attributes: ['id', 'content', 'isCorrect'] }]
      });
      questions.sort((a, b) => questionIds.indexOf(a.id) - questionIds.indexOf(b.id));
    }

    const data = result.toJSON();
    data.studentAnswers = studentAnswers.map(a => a.toJSON());
    data.questions = questions.map(q => q.toJSON());

    res.status(200).json({ status: 'success', data });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get all submissions (Only for teacher's sessions)
exports.getAllSubmissions = async (req, res) => {
  try {
    const { StudentResult, ExamSession, Exam, User, QuestionBank, StudentAnswer } = require('../models');

    // Only get submissions for sessions managed by the current teacher
    const results = await StudentResult.findAll({
      include: [
        {
          model: ExamSession,
          as: 'session',
          where: { teacherId: req.user.id },
          include: [{ model: Exam, as: 'exam', attributes: ['id', 'title', 'subject', 'duration'] }]
        },
        {
          model: User,
          as: 'student',
          attributes: ['id', 'fullName', 'username']
        }
      ],
      order: [['updatedAt', 'DESC']], // recent submissions/actives first
    });

    const now = new Date();

    // Auto-submit expired "Doing" results
    for (let r of results) {
      if (r.status === 'Doing' && r.session && r.session.exam) {
        let isExpired = false;

        // 1. Session ended globally
        const sessionEndTimeStr = typeof r.session.endTime === 'string' ? (r.session.endTime.endsWith('Z') ? r.session.endTime.slice(0, -1) : r.session.endTime) : r.session.endTime;
        const sessionEndTime = new Date(sessionEndTimeStr);

        if (now > sessionEndTime) {
          isExpired = true;
        } else if (r.startTime) {
          // 2. Exam duration elapsed for this student
          const durationMins = r.session.exam.duration; // minutes
          if (durationMins > 0) {
            const startStr = typeof r.startTime === 'string' ? (r.startTime.endsWith('Z') ? r.startTime.slice(0, -1) : r.startTime) : r.startTime;
            const startTime = new Date(startStr);
            const examEndTime = new Date(startTime.getTime() + durationMins * 60000);

            if (now > examEndTime) {
              isExpired = true;
            }
          }
        }

        if (isExpired) {
          r.status = 'Submitted';

          const formatSqlDate = (dt) => {
            const yyyy = dt.getFullYear();
            const mm = String(dt.getMonth() + 1).padStart(2, '0');
            const dd = String(dt.getDate()).padStart(2, '0');
            const hh = String(dt.getHours()).padStart(2, '0');
            const min = String(dt.getMinutes()).padStart(2, '0');
            const ss = String(dt.getSeconds()).padStart(2, '0');
            return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
          };

          r.submitTime = StudentResult.sequelize.literal(`'${formatSqlDate(now)}'`);
          await r.save();
        }
      }
    }

    const uniqueExamIds = [...new Set(results.map(r => r.session?.exam?.id).filter(Boolean))];
    let setOfExamsWithEssay = new Set();

    if (uniqueExamIds.length > 0) {
      const examsWithEssayData = await Exam.findAll({
        where: { id: uniqueExamIds },
        include: [{
          model: QuestionBank,
          as: 'questions',
          where: { type: 'Essay' },
          attributes: ['id']
        }]
      });
      setOfExamsWithEssay = new Set(examsWithEssayData.map(e => e.id));
    }

    const finalResults = results.map(r => {
      const data = r.toJSON();
      data.hasEssay = r.session?.exam ? setOfExamsWithEssay.has(r.session.exam.id) : false;
      return data;
    });

    res.status(200).json({ status: 'success', data: finalResults });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Teacher grades essay questions or manual override
exports.gradeSubmission = async (req, res) => {
  try {
    const { StudentResult, ExamSession, Exam, QuestionBank } = require('../models');
    const resultId = req.params.id;
    const { score } = req.body;

    const result = await StudentResult.findByPk(resultId, {
      include: [
        {
          model: ExamSession,
          as: 'session',
          include: [{ model: Exam, as: 'exam' }]
        }
      ],
    });
    if (!result) return res.status(404).json({ status: 'fail', message: 'Không tìm thấy bài làm' });

    // Chỉ giáo viên (hoặc admin) mới có quyền chấm
    if (req.user.role !== 'Teacher' && req.user.role !== 'Admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền chấm bài' });
    }

    if (score !== undefined) {
      let questionIds = [];
      try {
        const snapshot = JSON.parse(result.paperSnapshot);
        if (Array.isArray(snapshot) && snapshot.length > 0) {
          if (typeof snapshot[0] === 'number') {
            questionIds = snapshot;
          } else if (typeof snapshot[0] === 'object' && snapshot[0] !== null) {
            if (snapshot[0].q_id !== undefined) {
              questionIds = snapshot.map(s => s.q_id);
            }
          }
        }
      } catch(e) {}

      if (questionIds.length === 0 && result.session?.exam?.id) {
        const examWithQ = await Exam.findByPk(result.session.exam.id, {
          include: [{ model: QuestionBank, as: 'questions', through: { attributes: [] }, attributes: ['id'] }]
        });
        if (examWithQ && examWithQ.questions) {
          questionIds = examWithQ.questions.map(q => q.id);
        }
      }

      let questions = [];
      if (questionIds.length > 0) {
        questions = await QuestionBank.findAll({
          where: { id: questionIds },
          attributes: ['id', 'type']
        });
      }

      const totalQuestions = questions.length;
      let mcScoreBase = 0;
      let maxEssayScore = 10;

      if (totalQuestions > 0) {
        const essayCount = questions.filter(q => q.type === 'Essay').length;
        const mcCount = totalQuestions - essayCount;
        // Mỗi loại câu hỏi chiếm tỉ lệ tương ứng trong thang điểm 10
        maxEssayScore = (essayCount / totalQuestions) * 10;
        // Điểm phần trắc nghiệm: số câu đúng / tổng câu trắc nghiệm * phần điểm của trắc nghiệm
        if (mcCount > 0) {
          const mcMaxScore = (mcCount / totalQuestions) * 10;
          mcScoreBase = ((result.correctCount || 0) / mcCount) * mcMaxScore;
        }
      }

      const submittedEssayScore = parseFloat(score);
      
      if (submittedEssayScore < 0 || submittedEssayScore > maxEssayScore + 0.01) {
         return res.status(400).json({ status: 'fail', message: `Điểm tự luận không hợp lệ. Tối đa là ${maxEssayScore.toFixed(2)} điểm.` });
      }

      const finalScore = mcScoreBase + submittedEssayScore;

      result.score = parseFloat(finalScore.toFixed(2));
      await result.save();
    }

    res.status(200).json({ status: 'success', message: 'Đã chấm điểm thành công', data: result });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
