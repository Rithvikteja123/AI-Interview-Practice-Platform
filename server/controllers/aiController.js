const { Room, Session, Submission, Problem, User } = require('../models');
const aiService = require('../services/aiService');

const getInterviewerSuggestion = async (req, res, next) => {
  try {
    const { roomCode, candidateCode } = req.body;
    if (!roomCode) throw new Error('Room code is required');

    const room = await Room.findOne({ 
      where: { roomCode: roomCode.toUpperCase() },
      include: [
        { model: Problem, as: 'problems' },
        { model: User, as: 'participants' }
      ]
    });
    if (!room) { res.status(404); throw new Error('Room not found'); }
    if (room.hostId !== req.user.id) { res.status(403); throw new Error('Host only'); }

    const candidate = room.participants.find(p => p.id !== room.hostId);
    const candidateId = candidate ? candidate.id : null;

    const currentProblem = room.problems[room.currentProblemIndex];
    if (!currentProblem) {
      return res.status(200).json({
        success: true,
        suggestion: {
          observation: 'No active coding problem is currently selected.',
          suggestedQuestion: 'Select a coding problem to begin the technical evaluation.',
          reason: 'Waiting for problem selection.',
          type: 'probe'
        }
      });
    }

    let latestSubmission = null;
    if (candidateId) {
      latestSubmission = await Submission.findOne({
        where: {
          roomCode: room.roomCode,
          userId: candidateId, // Assuming Submission has userId? Ah wait, let's see. My submission model doesn't have userId currently mapped, let's fix it later or assume associations add it.
          // Wait, I didn't add userId explicitly in Submission schema in Sequelize. It was added by index.js associations. Yes, foreign keys are automatically named userId, problemId, sessionId.
          problemId: currentProblem.id
        },
        order: [['createdAt', 'DESC']]
      });
    }

    const session = await Session.findOne({ where: { roomId: room.id, endedAt: null } });
    const elapsedTime = session ? Math.round((Date.now() - new Date(session.startedAt).getTime()) / 60000) : 0;

    const suggestion = await aiService.generateInterviewerSuggestion({
      problemTitle: currentProblem.title,
      problemDescription: currentProblem.description,
      difficulty: currentProblem.difficulty,
      candidateCode: candidateCode || '',
      lastVerdict: latestSubmission?.verdict || null,
      elapsedTime
    });

    res.status(200).json({ success: true, suggestion });
  } catch (error) { next(error); }
};

const getPostInterviewReport = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { regenerate } = req.body;

    const session = await Session.findByPk(sessionId, {
      include: [
        { model: Room, as: 'room', include: [{ model: Problem, as: 'problems' }] }
      ]
    });
    
    if (!session) { res.status(404); throw new Error('Session not found'); }
    if (session.room.hostId !== req.user.id) { res.status(403); throw new Error('Host only'); }

    if (session.aiReport && session.aiReport.generatedAt && !regenerate) {
      return res.status(200).json({ success: true, report: session.aiReport });
    }

    const room = session.room;
    const problems = room ? room.problems : [];
    const submissions = await Submission.findAll({ where: { sessionId: session.id } });

    const aiReportData = await aiService.generatePostInterviewReport({
      title: room?.title || 'Technical Interview',
      duration: session.duration || 0,
      problems: problems.map(p => ({ title: p.title, difficulty: p.difficulty, description: p.description })),
      submissions: submissions.map(s => ({ problemId: s.problemId, verdict: s.verdict, language: s.language })),
      timeline: session.timeline || [],
      evaluation: session.evaluation || {},
      monitoring: {
        tabSwitchCount: session.tabSwitchCount || 0,
        cameraDisabledCount: session.cameraDisabledCount || 0,
        micMutedCount: session.micMutedCount || 0
      }
    });

    session.aiReport = { ...aiReportData, generatedAt: new Date() };
    await session.save();

    res.status(200).json({ success: true, report: session.aiReport });
  } catch (error) { next(error); }
};

module.exports = { getInterviewerSuggestion, getPostInterviewReport };
