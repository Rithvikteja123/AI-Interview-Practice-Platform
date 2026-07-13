const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Problem = sequelize.define('Problem', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Problem title is required' }
    }
  },
  slug: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notEmpty: { msg: 'Problem slug is required' }
    }
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Difficulty is required' }
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Description is required' }
    }
  },
  examples: {
    type: DataTypes.JSON, // Array of objects
    defaultValue: []
  },
  constraints: {
    type: DataTypes.JSON, // Array of strings
    defaultValue: []
  },
  starterCode: {
    type: DataTypes.JSON, // Object { cpp, java, python, javascript }
    defaultValue: {
      cpp: '',
      java: '',
      python: '',
      javascript: ''
    }
  },
  publicTestCases: {
    type: DataTypes.JSON, // Array of { input, expectedOutput }
    defaultValue: []
  },
  hiddenTestCases: {
    type: DataTypes.JSON, // Array of { input, expectedOutput }
    defaultValue: []
  },
  tags: {
    type: DataTypes.JSON, // Array of strings
    defaultValue: []
  },
  timeLimit: {
    type: DataTypes.INTEGER, // in ms
    defaultValue: 2000,
  },
  memoryLimit: {
    type: DataTypes.INTEGER, // in KB
    defaultValue: 51200,
  }
}, {
  timestamps: true,
});

module.exports = Problem;
