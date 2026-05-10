const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const StudentAnswer = sequelize.define(
  'StudentAnswer',
  {
    studentId: { type: DataTypes.INTEGER, primaryKey: true, field: 'student_id' },
    sessionId: { type: DataTypes.INTEGER, primaryKey: true, field: 'session_id' },
    questionId: { type: DataTypes.INTEGER, primaryKey: true, field: 'question_id' },
    selectedAnswerId: { type: DataTypes.INTEGER, allowNull: true, field: 'selected_answer_id' },
    textAnswer: { type: DataTypes.TEXT, allowNull: true, field: 'text_answer' },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Student_Answers',
    timestamps: false,
  }
);

module.exports = StudentAnswer;
