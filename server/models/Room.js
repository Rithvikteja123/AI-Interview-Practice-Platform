const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Room = sequelize.define('Room', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  roomCode: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  // hostId is added via associations in index.js
  status: {
    type: DataTypes.ENUM('waiting', 'active', 'ended'),
    defaultValue: 'waiting',
  },
  title: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  language: {
    type: DataTypes.STRING,
    defaultValue: 'javascript',
  },
  difficulty: {
    type: DataTypes.ENUM('easy', 'medium', 'hard'),
    defaultValue: 'medium',
  },
  scheduledDuration: {
    type: DataTypes.INTEGER, // in minutes
    defaultValue: 45,
  },
  currentProblemIndex: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  inviteToken: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: true,
  },
  passcodeHash: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  requiresPasscode: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  waitingRoomEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
  },
  maxParticipants: {
    type: DataTypes.INTEGER,
    defaultValue: 2,
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  timestamps: true,
});

module.exports = Room;
