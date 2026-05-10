const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Exam = sequelize.define(
  'Exam',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    teacherId: { type: DataTypes.INTEGER, allowNull: false, field: 'teacher_id' },
    title: { type: DataTypes.STRING(200), allowNull: false },
    subject: { type: DataTypes.STRING(100), allowNull: false },
    duration: { type: DataTypes.INTEGER, allowNull: false },
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Draft',
      validate: { isIn: [['Draft', 'Published', 'Closed']] },
    },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Exams',
    timestamps: false,
  }
);

module.exports = Exam;
