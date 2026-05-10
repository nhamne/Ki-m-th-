const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ExamSession = sequelize.define(
  'ExamSession',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    teacherId: { type: DataTypes.INTEGER, allowNull: false, field: 'teacher_id' },
    examId: { type: DataTypes.INTEGER, allowNull: false, field: 'exam_id' },
    classId: { type: DataTypes.INTEGER, allowNull: true, field: 'class_id' },
    sessionName: { type: DataTypes.STRING(200), allowNull: false, field: 'session_name' },
    password: { type: DataTypes.STRING(50), allowNull: true },
    startTime: { type: DataTypes.DATE, allowNull: false, field: 'start_time' },
    endTime: { type: DataTypes.DATE, allowNull: false, field: 'end_time' },
    shuffleQuestions: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'shuffle_questions' },
    shuffleAnswers: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'shuffle_answers' },
    antiCheat: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'anti_cheat' },
    showResultAfter: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'show_result_after' },
    answersVisible: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'answers_visible' },
    explanationsVisible: { type: DataTypes.BOOLEAN, defaultValue: true, field: 'explanations_visible' },
    notes: { type: DataTypes.STRING, allowNull: true },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Pending',
      validate: { isIn: [['Pending', 'Ongoing', 'Completed']] },
    },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Exam_Sessions',
    timestamps: false,
  }
);

module.exports = ExamSession;
