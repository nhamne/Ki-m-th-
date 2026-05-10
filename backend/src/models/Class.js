const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Class = sequelize.define(
  'Class',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    className: { type: DataTypes.STRING(100), allowNull: false, unique: true, field: 'class_name' },
    teacherId: { type: DataTypes.INTEGER, allowNull: true, field: 'teacher_id' },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Classes',
    timestamps: false,
  }
);

module.exports = Class;
