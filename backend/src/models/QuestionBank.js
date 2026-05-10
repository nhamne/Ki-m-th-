const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const QuestionBank = sequelize.define(
  'QuestionBank',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    teacherId: { type: DataTypes.INTEGER, allowNull: false, field: 'teacher_id' },
    content: { type: DataTypes.TEXT, allowNull: false },
    type: {
      type: DataTypes.STRING(20),
      allowNull: false,
      validate: { isIn: [['MultipleChoice', 'Essay']] },
    },
    level: {
      type: DataTypes.STRING(30),
      allowNull: false,
      validate: { isIn: [['Nhận biết', 'Thông hiểu', 'Vận dụng', 'Vận dụng cao']] },
    },
    subject: { type: DataTypes.STRING(100), allowNull: false },
    chapter: { type: DataTypes.STRING(100), allowNull: true },
    createdAt: { type: DataTypes.DATE, field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, field: 'updated_at' },
  },
  {
    tableName: 'Question_Bank',
    timestamps: false,
  }
);

module.exports = QuestionBank;
