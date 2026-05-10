const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const StudentResult = sequelize.define(
  'StudentResult',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    sessionId: { type: DataTypes.INTEGER, allowNull: false, field: 'session_id' },
    studentId: { type: DataTypes.INTEGER, allowNull: false, field: 'student_id' },
    paperSnapshot: { type: DataTypes.JSON, allowNull: false, field: 'paper_snapshot' },
    startTime: { type: DataTypes.DATE, allowNull: false, field: 'start_time' },
    submitTime: { type: DataTypes.DATE, allowNull: true, field: 'submit_time' },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Doing',
      validate: { isIn: [['Doing', 'Submitted']] },
    },
    correctCount: { type: DataTypes.INTEGER, allowNull: true, field: 'correct_count' },
    score: { type: DataTypes.DECIMAL(5, 2), allowNull: true },
    violationCount: { type: DataTypes.INTEGER, defaultValue: 0, field: 'violation_count' },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Student_Results',
    timestamps: false,
  }
);

module.exports = StudentResult;
