const { Room, Session, Problem, User } = require('../models');
const generateRoomCode = require('../utils/generateRoomCode');
const generateInviteToken = require('../utils/generateInviteToken');
const generatePasscode = require('../utils/generatePasscode');
const bcrypt = require('bcryptjs');
const { getTimeline, clearTimeline } = require('../sockets/editorSocket');
const { Op } = require('sequelize');

const includeAll = [
  { model: User, as: 'host', attributes: ['id', 'name', 'email', 'profileImage'] },
  { model: User, as: 'participants', attributes: ['id', 'name', 'email', 'profileImage'] },
  { model: Problem, as: 'problems', attributes: { exclude: ['hiddenTestCases'] } },
];

const createRoom = async (req, res, next) => {
  try {
    const { title, language, difficulty, scheduledDuration, problemIds } = req.body;

    let validatedProblemIds = [];
    if (problemIds) {
      if (!Array.isArray(problemIds)) throw new Error('problemIds must be an array');
      if (problemIds.length > 5) throw new Error('Maximum of 5 problems allowed');
      const uniqueIds = [...new Set(problemIds)];
      if (uniqueIds.length !== problemIds.length) throw new Error('Duplicate problemIds are not allowed');
      
      const count = await Problem.count({ where: { id: problemIds } });
      if (count !== problemIds.length) {
        res.status(404);
        throw new Error('One or more selected problems do not exist');
      }
      validatedProblemIds = problemIds;
    }

    let roomCode;
    let exists = true;
    while (exists) {
      roomCode = generateRoomCode();
      exists = await Room.findOne({ where: { roomCode } });
    }

    let inviteToken;
    let inviteExists = true;
    while (inviteExists) {
      inviteToken = generateInviteToken();
      inviteExists = await Room.findOne({ where: { inviteToken } });
    }

    const passcodeData = await generatePasscode();
    const dur = scheduledDuration || 45;
    const expiresAt = new Date(Date.now() + (dur * 60000));

    const room = await Room.create({
      roomCode,
      hostId: req.user.id,
      status: 'waiting',
      title: title || '',
      language: language || 'javascript',
      difficulty: difficulty || 'medium',
      scheduledDuration: dur,
      currentProblemIndex: 0,
      inviteToken,
      passcodeHash: passcodeData.hash,
      expiresAt,
    });

    await room.addParticipant(req.user.id);
    await room.addAdmittedParticipant(req.user.id);
    if (validatedProblemIds.length > 0) {
      await room.addProblems(validatedProblemIds);
    }

    const reloadedRoom = await Room.findByPk(room.id, { include: includeAll });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    res.status(201).json({
      success: true,
      room: {
        ...reloadedRoom.toJSON(),
        inviteLink: `${clientUrl}/join/${inviteToken}`,
        passcode: passcodeData.plaintext,
      }
    });
  } catch (error) { next(error); }
};

const joinRoom = async (req, res, next) => {
  try {
    const { roomCode } = req.body;
    if (!roomCode) throw new Error('Room code is required');

    const room = await Room.findOne({ where: { roomCode: roomCode.toUpperCase() }, include: includeAll });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.status === 'ended') { res.status(400); throw new Error('Interview ended'); }

    const alreadyJoined = room.participants.some(p => p.id === req.user.id);
    if (alreadyJoined) { res.status(400); throw new Error('Already joined'); }

    await room.addParticipant(req.user.id);

    const updatedRoom = await Room.findByPk(room.id, { include: includeAll });
    res.status(200).json({ success: true, room: updatedRoom });
  } catch (error) { next(error); }
};

const leaveRoom = async (req, res, next) => {
  try {
    const { roomCode } = req.body;
    if (!roomCode) throw new Error('Room code is required');

    const room = await Room.findOne({ where: { roomCode: roomCode.toUpperCase() }, include: includeAll });
    if (!room) { res.status(404); throw new Error('Room not found'); }

    const participant = room.participants.find(p => p.id === req.user.id);
    if (!participant) { res.status(400); throw new Error('Not in room'); }

    await room.removeParticipant(req.user.id);

    if (room.participants.length <= 1) { // 1 because we just removed one, wait length is before removal
      // If no participants remain (we just removed one, so if length was 1)
      await Room.destroy({ where: { id: room.id } });
      return res.status(200).json({ success: true, message: 'Room deleted' });
    }

    if (room.hostId === req.user.id) {
      const nextParticipant = room.participants.find(p => p.id !== req.user.id);
      if (nextParticipant) {
        room.hostId = nextParticipant.id;
        await room.save();
      }
    }

    const updatedRoom = await Room.findByPk(room.id, { include: includeAll });
    res.status(200).json({ success: true, message: 'Left room', room: updatedRoom });
  } catch (error) { next(error); }
};

const getRoomDetails = async (req, res, next) => {
  try {
    const room = await Room.findOne({ where: { roomCode: req.params.roomCode.toUpperCase() }, include: includeAll });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    const session = await Session.findOne({ where: { roomId: room.id } });
    res.status(200).json({ success: true, room, session });
  } catch (error) { next(error); }
};

const startInterview = async (req, res, next) => {
  try {
    const { roomCode } = req.body;
    const room = await Room.findOne({ where: { roomCode: roomCode.toUpperCase() }, include: includeAll });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.hostId !== req.user.id) { res.status(403); throw new Error('Only host can start'); }
    if (room.status !== 'waiting') { res.status(400); throw new Error('Interview not in waiting state'); }

    room.status = 'active';
    await room.save();

    const session = await Session.create({
      roomId: room.id,
      startedAt: new Date(),
    });

    res.status(200).json({ success: true, message: 'Started', room, session });
  } catch (error) { next(error); }
};

const endInterview = async (req, res, next) => {
  try {
    const { roomCode } = req.body;
    const room = await Room.findOne({ where: { roomCode: roomCode.toUpperCase() }, include: includeAll });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.hostId !== req.user.id) { res.status(403); throw new Error('Only host can end'); }
    if (room.status === 'ended') { res.status(400); throw new Error('Already ended'); }

    room.status = 'ended';
    await room.save();

    const session = await Session.findOne({ where: { roomId: room.id } });
    if (session) {
      session.endedAt = new Date();
      session.duration = Math.round((session.endedAt.getTime() - session.startedAt.getTime()) / 1000);
      session.timeline = getTimeline(roomCode) || [];
      await session.save();
      clearTimeline(roomCode);
    }

    res.status(200).json({ success: true, message: 'Ended', room, session });
  } catch (error) { next(error); }
};

const getMySessions = async (req, res, next) => {
  try {
    const sessions = await Session.findAll({
      include: [
        { model: Room, as: 'room', include: [
          { model: User, as: 'participants' },
          { model: User, as: 'host' }
        ] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 50
    });
    // Filter sessions where user is host or participant
    const userSessions = sessions.filter(s => 
      s.room && (s.room.hostId === req.user.id || s.room.participants.some(p => p.id === req.user.id))
    );
    res.status(200).json({ success: true, sessions: userSessions });
  } catch (error) { next(error); }
};

const submitEvaluation = async (req, res, next) => {
  try {
    const { roomCode, score, feedback, strongAreas, weakAreas, hireRecommendation } = req.body;
    const room = await Room.findOne({ where: { roomCode: roomCode.toUpperCase() } });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.hostId !== req.user.id) { res.status(403); throw new Error('Host only'); }

    const session = await Session.findOne({ where: { roomId: room.id } });
    if (!session) { res.status(404); throw new Error('Session not found'); }

    session.evaluation = {
      score: score !== undefined ? score : session.evaluation?.score,
      feedback: feedback || session.evaluation?.feedback || '',
      strongAreas: strongAreas || session.evaluation?.strongAreas || [],
      weakAreas: weakAreas || session.evaluation?.weakAreas || [],
      hireRecommendation: hireRecommendation || session.evaluation?.hireRecommendation || '',
      submittedAt: new Date(),
    };
    await session.save();
    res.status(200).json({ success: true, session });
  } catch (error) { next(error); }
};

const getInvitePreview = async (req, res, next) => {
  try {
    const room = await Room.findOne({ 
      where: { inviteToken: req.params.inviteToken },
      include: [{ model: User, as: 'host', attributes: ['name'] }]
    });
    if (!room) { res.status(404); throw new Error('Invalid invite link'); }
    res.status(200).json({ success: true, room: { title: room.title, host: room.host, scheduledDuration: room.scheduledDuration, status: room.status, expiresAt: room.expiresAt, requiresPasscode: room.requiresPasscode } });
  } catch (error) { next(error); }
};

const joinByInvite = async (req, res, next) => {
  try {
    const { inviteToken, passcode } = req.body;
    const room = await Room.findOne({ 
      where: { inviteToken },
      include: [
        { model: User, as: 'admittedParticipants' },
        { model: User, as: 'pendingParticipants' },
        { model: User, as: 'participants' }
      ]
    });
    if (!room) { res.status(404); throw new Error('Invalid invite link'); }
    if (room.status === 'ended') { res.status(400); throw new Error('Ended'); }
    if (room.expiresAt && new Date() > room.expiresAt) { res.status(400); throw new Error('Expired'); }
    if (room.participants.length >= room.maxParticipants) { res.status(400); throw new Error('Full'); }

    const isMatch = await bcrypt.compare(passcode, room.passcodeHash);
    if (!isMatch) { res.status(401); throw new Error('Incorrect passcode'); }

    if (room.admittedParticipants.some(p => p.id === req.user.id)) return res.status(200).json({ success: true, status: 'admitted', room });
    if (room.pendingParticipants.some(p => p.id === req.user.id)) return res.status(200).json({ success: true, status: 'waiting', room });

    if (room.waitingRoomEnabled) {
      await room.addPendingParticipant(req.user.id);
      const updated = await Room.findByPk(room.id, { include: includeAll });
      res.status(200).json({ success: true, status: 'waiting', room: updated });
    } else {
      await room.addParticipant(req.user.id);
      await room.addAdmittedParticipant(req.user.id);
      const updated = await Room.findByPk(room.id, { include: includeAll });
      res.status(200).json({ success: true, status: 'admitted', room: updated });
    }
  } catch (error) { next(error); }
};

const regeneratePasscode = async (req, res, next) => {
  try {
    const room = await Room.findOne({ where: { roomCode: req.params.roomCode.toUpperCase() } });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.hostId !== req.user.id) { res.status(403); throw new Error('Host only'); }

    const data = await generatePasscode();
    room.passcodeHash = data.hash;
    await room.save();
    res.status(200).json({ success: true, passcode: data.plaintext });
  } catch (error) { next(error); }
};

module.exports = {
  createRoom, joinRoom, leaveRoom, getRoomDetails, startInterview, endInterview,
  getMySessions, submitEvaluation, getInvitePreview, joinByInvite, regeneratePasscode
};
