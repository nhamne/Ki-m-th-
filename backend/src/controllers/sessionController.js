const { ExamSession, Exam, Class, StudentResult } = require('../models');
const { Op } = require('sequelize');

// @desc   Get all exam sessions for a student
// @route  GET /api/v1/sessions/student
// @access Private/Student
exports.getStudentSessions = async (req, res) => {
  try {
    const classId = req.user.classId;
    if (!classId) {
      return res.status(200).json({ status: 'success', data: [] });
    }

    const sessions = await ExamSession.findAll({
      where: { classId },
      include: [
        { model: Exam, as: 'exam', attributes: ['title', 'duration', 'subject'] },
        {
          model: StudentResult,
          as: 'results',
          attributes: ['id', 'status'],
          where: { studentId: req.user.id },
          required: false
        }
      ],
      order: [['startTime', 'DESC']]
    });

    res.status(200).json({ status: 'success', data: sessions });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Create exam session
// @route  POST /api/v1/sessions
// @access Private/Teacher
exports.createSession = async (req, res) => {
  try {
    const {
      exam_id,
      class_id,
      session_name,
      password,
      start_time,
      end_time,
      shuffle_questions,
      shuffle_answers,
      anti_cheat,
      show_result_after,
      answers_visible,
      explanations_visible,
      notes,
      status
    } = req.body;

    const exam = await Exam.findByPk(exam_id);
    if (!exam) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy đề thi' });
    }

    const classRef = await Class.findByPk(class_id);
    if (!classRef) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy lớp học' });
    }

    if (new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ status: 'fail', message: 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu' });
    }

    const formatSqlDate = (dtStr) => {
       const dt = new Date(dtStr);
       const yyyy = dt.getFullYear();
       const mm = String(dt.getMonth() + 1).padStart(2, '0');
       const dd = String(dt.getDate()).padStart(2, '0');
       const hh = String(dt.getHours()).padStart(2, '0');
       const min = String(dt.getMinutes()).padStart(2, '0');
       const ss = String(dt.getSeconds()).padStart(2, '0');
       return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
    };

    const overlap = await ExamSession.findOne({
      where: {
        classId: class_id,
        [Op.and]: [
          ExamSession.sequelize.literal(`start_time < '${formatSqlDate(end_time)}'`),
          ExamSession.sequelize.literal(`end_time > '${formatSqlDate(start_time)}'`)
        ]
      }
    });

    if (overlap) {
      return res.status(400).json({ 
        status: 'fail', 
        message: 'Lớp học này đã có ca thi khác được xếp trùng trong khung giờ này. Vui lòng chọn thời gian khác!' 
      });
    }

    const session = await ExamSession.create({
      teacherId: req.user.id,
      examId: exam_id,
      classId: class_id,
      sessionName: session_name,
      password: password || null,
      startTime: ExamSession.sequelize.literal(`'${formatSqlDate(start_time)}'`),
      endTime: ExamSession.sequelize.literal(`'${formatSqlDate(end_time)}'`),
      shuffleQuestions: shuffle_questions || false,
      shuffleAnswers: shuffle_answers || false,
      antiCheat: anti_cheat || false,
      showResultAfter: show_result_after !== undefined ? show_result_after : true,
      answersVisible: answers_visible !== undefined ? answers_visible : true,
      explanationsVisible: explanations_visible !== undefined ? explanations_visible : true,
      notes: notes || null,
      status: status || 'Pending'
    });

    res.status(201).json({
      status: 'success',
      data: session
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Update exam session
// @route  PUT /api/v1/sessions/:id
// @access Private/Teacher
exports.updateSession = async (req, res) => {
  try {
    const session = await ExamSession.findByPk(req.params.id);
    if (!session) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy ca thi' });
    }
    
    if (session.teacherId != req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền chỉnh sửa ca thi này' });
    }

    // Check if students are currently taking the exam
    const resultsCount = await StudentResult.count({ where: { sessionId: session.id } });
    if (resultsCount > 0) {
      return res.status(400).json({ status: 'fail', message: 'Không thể chỉnh sửa ca thi đã có sinh viên tham gia' });
    }

    const {
      exam_id, class_id, session_name, password, start_time, end_time,
      shuffle_questions, shuffle_answers, anti_cheat, show_result_after,
      answers_visible, explanations_visible, notes, status
    } = req.body;

    if (start_time && end_time && new Date(end_time) <= new Date(start_time)) {
      return res.status(400).json({ status: 'fail', message: 'Thời gian kết thúc phải lớn hơn thời gian bắt đầu' });
    }

    const formatSqlDate = (dtStr) => {
       const dt = new Date(dtStr);
       const yyyy = dt.getFullYear();
       const mm = String(dt.getMonth() + 1).padStart(2, '0');
       const dd = String(dt.getDate()).padStart(2, '0');
       const hh = String(dt.getHours()).padStart(2, '0');
       const min = String(dt.getMinutes()).padStart(2, '0');
       const ss = String(dt.getSeconds()).padStart(2, '0');
       return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
    };

    // overlap check for updates
    if (start_time && end_time && class_id) {
      const overlap = await ExamSession.findOne({
        where: {
          classId: class_id,
          id: { [Op.ne]: session.id },
          [Op.and]: [
            ExamSession.sequelize.literal(`start_time < '${formatSqlDate(end_time)}'`),
            ExamSession.sequelize.literal(`end_time > '${formatSqlDate(start_time)}'`)
          ]
        }
      });

      if (overlap) {
        return res.status(400).json({ status: 'fail', message: 'Lớp học này đã có ca thi khác được xếp trùng trong khung giờ này.' });
      }
    }

    if (exam_id !== undefined) session.examId = exam_id;
    if (class_id !== undefined) session.classId = class_id;
    if (session_name !== undefined) session.sessionName = session_name;
    if (password !== undefined) session.password = password || null;
    if (start_time) session.startTime = ExamSession.sequelize.literal(`'${formatSqlDate(start_time)}'`);
    if (end_time) session.endTime = ExamSession.sequelize.literal(`'${formatSqlDate(end_time)}'`);
    if (shuffle_questions !== undefined) session.shuffleQuestions = shuffle_questions;
    if (shuffle_answers !== undefined) session.shuffleAnswers = shuffle_answers;
    if (anti_cheat !== undefined) session.antiCheat = anti_cheat;
    if (show_result_after !== undefined) session.showResultAfter = show_result_after;
    if (answers_visible !== undefined) session.answersVisible = answers_visible;
    if (explanations_visible !== undefined) session.explanationsVisible = explanations_visible;
    if (notes !== undefined) session.notes = notes || null;
    if (status !== undefined) session.status = status;

    await session.save();

    res.status(200).json({
      status: 'success',
      data: session
    });
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message });
  }
};

// @desc   Delete exam session
// @route  DELETE /api/v1/sessions/:id
// @access Private/Teacher
exports.deleteSession = async (req, res) => {
  try {
    const session = await ExamSession.findByPk(req.params.id);
    if (!session) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy ca thi' });
    }

    if (session.teacherId != req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền xóa ca thi này' });
    }

    const resultsCount = await StudentResult.count({ where: { sessionId: session.id } });
    if (resultsCount > 0) {
      return res.status(400).json({ status: 'fail', message: 'Không thể xóa ca thi đã có sinh viên làm bài' });
    }

    try {
      await session.destroy();
    } catch (dbErr) {
      if (dbErr.message && dbErr.message.includes('REFERENCE constraint')) {
        return res.status(400).json({ status: 'fail', message: 'Hệ thống đã ghi nhận sinh viên đang thao tác hoặc truy cập vào ca thi này nên không thể xóa.' });
      }
      throw dbErr;
    }
    
    res.status(200).json({ status: 'success', message: 'Ca thi đã được xóa' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Start taking an exam session
exports.startSession = async (req, res) => {
  try {
    const { Exam, QuestionBank, Answer, StudentResult, ExamSession } = require('../models');
    
    // Fetch session details with questions
    const session = await ExamSession.findByPk(req.params.id, {
      include: [
        { 
          model: Exam,
          as: 'exam',
          include: [
            { 
              model: QuestionBank, 
              as: 'questions',
              through: { attributes: [] },
              include: [{ model: Answer, as: 'answers', attributes: ['id', 'content'] }] 
            }
          ]
        }
      ]
    });
    
    if (!session) {
       return res.status(404).json({ status: 'fail', message: 'Ca thi không tồn tại' });
    }

    // Verify time constraint
    const now = new Date();
    
    // Normalize date strings to avoid UTC parsing forcing an inaccurate shift (since db stores straight local times)
    const stStr = session.startTime instanceof Date ? session.startTime.toISOString() : String(session.startTime);
    const edStr = session.endTime instanceof Date ? session.endTime.toISOString() : String(session.endTime);
    
    const stParsed = new Date(stStr.endsWith('Z') ? stStr.slice(0, -1) : stStr);
    const edParsed = new Date(edStr.endsWith('Z') ? edStr.slice(0, -1) : edStr);

    if (now < stParsed || now > edParsed) {
       return res.status(400).json({ status: 'fail', message: 'Ca thi không ở trạng thái Đang diễn ra' });
    }

    // Check if the student already submitted
    let result = await StudentResult.findOne({
       where: { sessionId: session.id, studentId: req.user.id }
    });

    if (result && result.status === 'Submitted') {
       return res.status(400).json({ status: 'fail', message: 'Bạn đã nộp bài thi này rồi.' });
    }

    // Start a new tracking record if none exists
    if (!result) {
       const formatSqlDate = (dt) => {
         const yyyy = dt.getFullYear();
         const mm = String(dt.getMonth() + 1).padStart(2, '0');
         const dd = String(dt.getDate()).padStart(2, '0');
         const hh = String(dt.getHours()).padStart(2, '0');
         const min = String(dt.getMinutes()).padStart(2, '0');
         const ss = String(dt.getSeconds()).padStart(2, '0');
         return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
       };
       result = await StudentResult.create({
          sessionId: session.id,
          studentId: req.user.id,
          paperSnapshot: JSON.stringify(session.exam?.questions?.map(q => q.id) || []),
          startTime: StudentResult.sequelize.literal(`'${formatSqlDate(now)}'`),
          status: 'Doing'
       });
    }

    res.status(200).json({ status: 'success', data: { session, result } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get session monitor data
// @route  GET /api/v1/sessions/:id/monitor
// @access Private/Teacher
exports.getMonitorData = async (req, res) => {
  try {
    const { ExamSession, Exam, Class, User, StudentResult, StudentAnswer } = require('../models');

    const session = await ExamSession.findByPk(req.params.id, {
      include: [
        { model: Exam, as: 'exam', attributes: ['title', 'duration'] },
        { model: Class, as: 'class', attributes: ['className'] }
      ]
    });

    if (!session) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy ca thi' });
    }

    if (session.teacherId != req.user.id && req.user.role !== 'Admin') {
      return res.status(403).json({ status: 'fail', message: 'Không có quyền truy cập ca thi này' });
    }

    const students = await User.findAll({
      where: { classId: session.classId, role: 'Student' },
      attributes: ['id', 'fullName']
    });

    const results = await StudentResult.findAll({
      where: { sessionId: session.id }
    });

    const studentAnswersRaw = await StudentAnswer.findAll({
      where: { sessionId: session.id },
      attributes: ['studentId']
    });
    
    const countMap = {};
    studentAnswersRaw.forEach(ans => {
      countMap[ans.studentId] = (countMap[ans.studentId] || 0) + 1;
    });

    const monitoringData = students.map((student) => {
      const rs = results.find(r => r.studentId === student.id);
      
      let status = 'Chưa tham gia';
      let progress = 0;
      let violationCount = 0;
      let timeRemaining = null;
      let score = null;
      
      if (rs) {
        let totalQuestions = 0;
        try {
          const snapshot = JSON.parse(rs.paperSnapshot);
          if (Array.isArray(snapshot)) totalQuestions = snapshot.length;
        } catch (e) {}

        violationCount = rs.violationCount || 0;
        status = rs.status;
        score = rs.score;

        if (status === 'Submitted') {
          progress = 100;
          status = 'Đã nộp bài';
        } else if (status === 'Doing') {
          status = 'Đang làm bài';
          const answered = countMap[student.id] || 0;
          progress = totalQuestions > 0 ? Math.round((answered / totalQuestions) * 100) : 0;
          progress = Math.min(progress, 100);

          const durationMins = session.exam?.duration || 0;
          let stTimeStr;
          if (rs.startTime instanceof Date) {
            stTimeStr = rs.startTime.toISOString();
          } else {
            stTimeStr = String(rs.startTime);
          }
          const startTime = new Date(stTimeStr.endsWith('Z') ? stTimeStr.slice(0, -1) : stTimeStr).getTime();
          const limitTime = startTime + durationMins * 60000;
          const now = new Date().getTime();
          
          let timeLeftMs = limitTime - now;
          if (timeLeftMs <= 0) {
             timeRemaining = 'Hết giờ';
          } else {
             const mins = Math.floor(timeLeftMs / 60000);
             const secs = Math.floor((timeLeftMs % 60000) / 1000);
             timeRemaining = `${mins}p ${secs}s`;
          }
        }
      }

      return {
        id: student.id,
        fullName: student.fullName,
        status,
        progress,
        violationCount,
        timeRemaining,
        score
      };
    });

    res.status(200).json({
      status: 'success',
      data: {
         session: {
           sessionName: session.sessionName || session.exam?.title,
           className: session.class?.className,
           duration: session.exam?.duration
         },
         students: monitoringData
      }
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Record a violation during exam
// @route  PATCH /api/v1/sessions/:id/violation
// @access Private/Student
exports.recordViolation = async (req, res) => {
  try {
    const { StudentResult } = require('../models');
    
    const result = await StudentResult.findOne({
      where: { sessionId: req.params.id, studentId: req.user.id }
    });

    if (!result) {
      return res.status(404).json({ status: 'fail', message: 'Không tìm thấy kết quả làm bài' });
    }

    if (result.status === 'Submitted') {
      return res.status(400).json({ status: 'fail', message: 'Bài thi đã kết thúc' });
    }

    result.violationCount = (result.violationCount || 0) + 1;
    await result.save();

    res.status(200).json({ status: 'success', data: { violationCount: result.violationCount } });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
