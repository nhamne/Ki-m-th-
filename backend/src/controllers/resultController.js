const { StudentResult, ExamSession, Exam, User } = require('../models');

// @desc   Get results for the current student
exports.getMyResults = async (req, res) => {
  try {
    const results = await StudentResult.findAll({
      where: { studentId: req.user.id },
      include: [
        { 
          model: ExamSession, 
          as: 'session',
          include: [{ model: Exam, as: 'exam' }]
        }
      ],
      order: [['submitTime', 'DESC']],
    });

    res.status(200).json({ status: 'success', data: results });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get specific result by ID
exports.getResultById = async (req, res) => {
  try {
    const result = await StudentResult.findByPk(req.params.id, {
      include: [
        { 
          model: ExamSession, 
          as: 'session',
          include: [{ model: Exam, as: 'exam' }]
        },
        { model: User, as: 'student', attributes: ['id', 'fullName', 'username'] }
      ]
    });

    if (!result) {
      return res.status(404).json({ status: 'fail', message: 'Result not found' });
    }

    // Role check
    if (req.user.role === 'Student' && result.studentId !== req.user.id) {
      return res.status(403).json({ status: 'fail', message: 'Not authorized' });
    }

    const { StudentAnswer, QuestionBank, Answer } = require('../models');

    // Fetch student's specific answers for this session
    const studentAnswers = await StudentAnswer.findAll({
      where: {
        studentId: result.studentId,
        sessionId: result.sessionId
      }
    });

    // Fetch all questions for the exam and their options/answers
    const questions = await QuestionBank.findAll({
      include: [
        { 
          model: Exam, 
          as: 'exams', 
          where: { id: result.session.examId },
          attributes: [] // Only used for join
        },
        { 
          model: Answer, 
          as: 'answers' 
        }
      ],
      order: [['id', 'ASC']]
    });

    // Merge student answers with questions
    const detailedQuestions = questions.map(q => {
      const qObj = q.toJSON();
      const studentAns = studentAnswers.find(sa => sa.questionId === q.id);
      
      qObj.studentAnswerId = studentAns ? studentAns.selectedAnswerId : null;
      qObj.textAnswer = studentAns ? studentAns.textAnswer : null;
      qObj.isCorrect = false;

      // Ensure we don't leak correct answers if config is false
      if (result.session.answersVisible === false) {
        qObj.answers.forEach(a => delete a.isCorrect); // Hide what was correct
        delete qObj.explanation;
      } else {
        // If answers are visible, calculate if student was correct for front-end rendering
        const correctAns = qObj.answers.find(a => a.isCorrect);
        if (correctAns && studentAns && correctAns.id === studentAns.selectedAnswerId) {
          qObj.isCorrect = true;
        }
      }

      if (result.session.explanationsVisible === false) {
        delete qObj.explanation; // Hide explanation
      }

      return qObj;
    });

    const responseData = {
      ...result.toJSON(),
      questionsDetails: detailedQuestions
    };

    res.status(200).json({ status: 'success', data: responseData });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get all results (Admin)
exports.getAllResults = async (req, res) => {
  try {
    const results = await StudentResult.findAll({
      include: [
        { model: ExamSession, as: 'session', include: ['exam'] },
        { model: User, as: 'student', attributes: ['id', 'fullName', 'username'] }
      ],
      order: [['submitTime', 'DESC']],
    });

    res.status(200).json({ status: 'success', data: results });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get statistics for a specific exam
exports.getExamStatistics = async (req, res) => {
  try {
    res.status(200).json({
      status: 'success',
      data: {
        totalStudents: 0,
        averageScore: 0,
        highestScore: 0,
        lowestScore: 0,
      },
      message: 'Not implemented in this version',
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
