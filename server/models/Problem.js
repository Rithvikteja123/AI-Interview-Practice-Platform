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
  // ── Library Metadata ───────────────────────────────────
  pattern: {
    type: DataTypes.STRING,    // e.g. "Two Pointers", "Sliding Window"
    allowNull: true,
  },
  source: {
    type: DataTypes.STRING,    // e.g. "LeetCode", "HackerRank"
    allowNull: true,
  },
  sourceUrl: {
    type: DataTypes.STRING,    // Original problem URL
    allowNull: true,
  },
  category: {
    type: DataTypes.STRING,    // e.g. "Arrays", "Trees", "Graphs"
    allowNull: true,
  },
  companies: {
    type: DataTypes.JSON,      // Array of company names
    defaultValue: [],
  },
  estimatedTime: {
    type: DataTypes.INTEGER,   // Minutes to solve
    allowNull: true,
  },
  order: {
    type: DataTypes.INTEGER,   // Display ordering within a category
    defaultValue: 0,
  },
  // ── Content (nullable for lazy AI generation) ──────────
  description: {
    type: DataTypes.TEXT,
    allowNull: true,           // null = not yet generated
    defaultValue: null,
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
    defaultValue: null,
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
  // ── AI Generation Tracking ─────────────────────────────
  aiGenerated: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  aiGeneratedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  // ── Execution Limits ───────────────────────────────────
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
