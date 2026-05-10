const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const { sequelize } = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    username: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    password: { type: DataTypes.STRING(255), allowNull: false },
    fullName: { type: DataTypes.STRING(100), allowNull: false, field: 'full_name' },
    role: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'Student',
      validate: { isIn: [['Teacher', 'Student', 'Admin']] },
    },
    classId: { type: DataTypes.INTEGER, allowNull: true, field: 'class_id' },
    createdAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'created_at' },
    updatedAt: { type: DataTypes.DATE, defaultValue: sequelize.literal('GETDATE()'), field: 'updated_at' },
  },
  {
    tableName: 'Users',
    timestamps: false,
    hooks: {
      beforeCreate: async (user) => {
        if (user.password) user.password = await bcrypt.hash(user.password, 12);
      },
      beforeUpdate: async (user) => {
        if (user.changed('password')) user.password = await bcrypt.hash(user.password, 12);
      },
    },
  }
);

User.prototype.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = User;
