const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Submission = sequelize.define('Submission', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  // roomId is a string representing the code, or should we link it?
  // Let's keep it as string roomCode for simplicity, or we can use roomId
  roomCode: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  language: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  code: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  stdin: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  stdout: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  stderr: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  compileOutput: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  verdict: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  runtime: {
    type: DataTypes.STRING,
    defaultValue: '0',
  },
  memory: {
    type: DataTypes.STRING,
    defaultValue: '0',
  },
}, {
  timestamps: true,
});

module.exports = Submission;
