const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Question = sequelize.define(
  'Question',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: { notEmpty: { msg: 'Question content is required' } },
    },
    type: {
      type: DataTypes.ENUM('multiple_choice', 'true_false', 'short_answer', 'essay'),
      defaultValue: 'multiple_choice',
    },
    // Stored as JSON string: [{ label: 'A', content: '...' }, ...]
    options: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const val = this.getDataValue('options');
        return val ? JSON.parse(val) : [];
      },
      set(val) {
        this.setDataValue('options', JSON.stringify(val));
      },
    },
    // Correct answer: letter (A/B/C/D) for MC, 'true'/'false' for TF, text for short
    correctAnswer: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    explanation: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    difficulty: {
      type: DataTypes.ENUM('easy', 'medium', 'hard'),
      defaultValue: 'medium',
    },
    points: {
      type: DataTypes.FLOAT,
      defaultValue: 1,
    },
    // Tags stored as JSON array
    tags: {
      type: DataTypes.TEXT,
      allowNull: true,
      get() {
        const val = this.getDataValue('tags');
        return val ? JSON.parse(val) : [];
      },
      set(val) {
        this.setDataValue('tags', JSON.stringify(val));
      },
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    // FK: SubjectId (set via association)
    // FK: createdById (set via association)
  },
  {
    tableName: 'Questions',
    timestamps: true,
  }
);

module.exports = Question;
