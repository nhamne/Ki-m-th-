const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ExamQuestion = sequelize.define(
  'ExamQuestion',
  {
    examId: { type: DataTypes.INTEGER, primaryKey: true, field: 'exam_id' },
    questionId: { type: DataTypes.INTEGER, primaryKey: true, field: 'question_id' },
    orderIndex: { type: DataTypes.INTEGER, allowNull: true, field: 'order_index' },
    autoGenerateConfig: { type: DataTypes.JSON, allowNull: true, field: 'auto_generate_config' },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Exam_Questions',
    timestamps: false,
  }
);

module.exports = ExamQuestion;
