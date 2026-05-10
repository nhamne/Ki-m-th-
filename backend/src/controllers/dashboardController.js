const { QuestionBank, Exam, ExamSession } = require('../models');

// @desc   Get stats for teacher dashboard
exports.getTeacherStats = async (req, res) => {
  try {
    const teacherId = req.user.id;

    const totalQuestions = await QuestionBank.count({ where: { teacherId } });
    const totalExams = await Exam.count({ where: { teacherId } });

    const { Op } = require('sequelize');
    const now = new Date();

    const formatDBDate = (dt) => {
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      const hh = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');
      const ss = String(dt.getSeconds()).padStart(2, '0');
      return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
    };

    const activeTime = formatDBDate(now);

    // ExamSessions currently Ongoing (startTime <= now <= endTime)
    const ongoingSessions = await ExamSession.count({
      where: {
        teacherId,
        status: { [Op.ne]: 'Cancelled' }, // Ensure it isn't cancelled
        [Op.and]: [
          ExamSession.sequelize.literal(`start_time <= '${activeTime}'`),
          ExamSession.sequelize.literal(`end_time >= '${activeTime}'`)
        ]
      }
    });

    // ExamSessions Pending (startTime > now)
    const pendingSessions = await ExamSession.count({
      where: {
        teacherId,
        status: { [Op.ne]: 'Cancelled' },
        [Op.and]: [
          ExamSession.sequelize.literal(`start_time > '${activeTime}'`)
        ]
      }
    });

    res.status(200).json({
      status: 'success',
      data: {
        totalQuestions,
        totalExams,
        ongoingSessions,
        pendingSessions
      }
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};

// @desc   Get stats for student dashboard
exports.getStudentStats = async (req, res) => {
  try {
    const studentId = req.user.id;
    const classId = req.user.classId;

    const { Op } = require('sequelize');
    const { StudentResult, ExamSession, Exam } = require('../models');
    const now = new Date();

    // Compute locally for DB formatting
    const formatDBDate = (dt) => {
      const yyyy = dt.getFullYear();
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const dd = String(dt.getDate()).padStart(2, '0');
      const hh = String(dt.getHours()).padStart(2, '0');
      const min = String(dt.getMinutes()).padStart(2, '0');
      const ss = String(dt.getSeconds()).padStart(2, '0');
      return `${yyyy}${mm}${dd} ${hh}:${min}:${ss}`;
    };

    const activeTime = formatDBDate(now);

    let availableExamsCount = 0;
    let ongoingExamsCount = 0;
    let upcomingList = [];

    if (classId) {
      // Available = Now is before endTime and not cancelled
      availableExamsCount = await ExamSession.count({
        where: {
          classId,
          status: { [Op.ne]: 'Cancelled' },
          [Op.and]: [
            ExamSession.sequelize.literal(`end_time >= '${activeTime}'`)
          ]
        }
      });

      // Ongoing = Now is within start/endTime
      ongoingExamsCount = await ExamSession.count({
        where: {
          classId,
          status: { [Op.ne]: 'Cancelled' },
          [Op.and]: [
            ExamSession.sequelize.literal(`start_time <= '${activeTime}'`),
            ExamSession.sequelize.literal(`end_time >= '${activeTime}'`)
          ]
        }
      });

      // Upcoming = Now is before startTime
      upcomingList = await ExamSession.findAll({
        where: {
          classId,
          status: { [Op.ne]: 'Cancelled' },
          [Op.and]: [
            ExamSession.sequelize.literal(`start_time > '${activeTime}'`)
          ]
        },
        include: [{ model: Exam, as: 'exam', attributes: ['title', 'duration'] }],
        order: [['startTime', 'ASC']],
        limit: 5
      });
    }

    // Results logic
    const completedExamsCount = await StudentResult.count({
      where: { studentId, status: 'Submitted' }
    });

    const submittedScoreRows = await StudentResult.findAll({
      attributes: ['score'],
      where: { studentId, status: 'Submitted' },
      raw: true
    });

    let averageScore = 0;
    if (submittedScoreRows.length > 0) {
      const gradedRows = submittedScoreRows.filter(r => r.score !== null && parseFloat(r.score) !== -1);
      if (gradedRows.length > 0) {
        const sum = gradedRows.reduce((acc, curr) => acc + parseFloat(curr.score || 0), 0);
        averageScore = (sum / gradedRows.length).toFixed(1);
      }
    }

    const recentResultsList = await StudentResult.findAll({
      where: { studentId, status: 'Submitted' },
      include: [
        {
          model: ExamSession, as: 'session', attributes: ['sessionName'],
          include: [{ model: Exam, as: 'exam', attributes: ['title'] }]
        }
      ],
      order: [['submitTime', 'DESC']],
      limit: 5
    });

    // Formatting date helper for frontend to use directly
    const formatDateObj = (dtStr) => {
      const dt = new Date(dtStr);
      return dt.toLocaleDateString('vi-VN');
    };

    const formattedUpcoming = upcomingList.map(s => ({
      id: s.id,
      title: s.exam?.title || s.sessionName,
      date: formatDateObj(s.startTime),
      duration: s.exam?.duration || 0
    }));

    const formattedRecent = recentResultsList.map(r => ({
      id: r.id,
      title: r.session?.exam?.title || r.session?.sessionName || 'Không xác định',
      score: r.score !== null && parseFloat(r.score) !== -1 ? parseFloat(r.score) : -1,
      status: r.score !== null && parseFloat(r.score) !== -1 ? (parseFloat(r.score) >= 5) : null
    }));

    res.status(200).json({
      status: 'success',
      data: {
        availableExamsCount,
        completedExamsCount,
        ongoingExamsCount,
        averageScore,
        upcomingList: formattedUpcoming,
        recentResultsList: formattedRecent
      }
    });

  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
};
