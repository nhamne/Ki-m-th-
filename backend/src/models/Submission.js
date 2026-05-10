const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Submission = sequelize.define(
  'Submission',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    // FK: ExamId, StudentId, GradedById via associations
    startedAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('GETDATE()'),
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    timeSpent: {
      type: DataTypes.INTEGER, // in seconds
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('in_progress', 'submitted', 'graded', 'expired'),
      defaultValue: 'in_progress',
    },
    totalScore: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    percentage: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
    isPassed: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
    },
    gradedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    teacherNote: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'Submissions',
    timestamps: true,
    indexes: [
      // Prevent double-submission
      {
        unique: true,
        fields: ['ExamId', 'StudentId'],
        name: 'unique_exam_student',
      },
    ],
  }
);

module.exports = Submission;
