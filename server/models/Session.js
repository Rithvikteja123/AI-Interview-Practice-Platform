const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Session = sequelize.define('Session', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  startedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  endedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  duration: {
    type: DataTypes.INTEGER, // in seconds
    defaultValue: 0,
  },
  tabSwitchCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  cameraDisabledCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  micMutedCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  codeEdits: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  chatMessages: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  notes: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
  timeline: {
    type: DataTypes.JSON, // Array of { timestamp, user, code }
    defaultValue: [],
  },
  evaluation: {
    type: DataTypes.JSON, // Object { score, feedback, strongAreas, weakAreas, hireRecommendation, submittedAt }
    defaultValue: {},
  },
  aiReport: {
    type: DataTypes.JSON, // Object { overallScore, summary, strengths, weaknesses, problemSolving, codeQuality, communication, recommendedTopics, nextSteps, generatedAt }
    defaultValue: {},
  },
}, {
  timestamps: true,
});

module.exports = Session;
