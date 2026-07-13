const express = require('express');
const {
  createRoom,
  joinRoom,
  leaveRoom,
  getRoomDetails,
  startInterview,
  endInterview,
  getMySessions,
  submitEvaluation,
  getInvitePreview,
  joinByInvite,
  regeneratePasscode,
} = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public routes
router.get('/invite/:inviteToken/preview', getInvitePreview);

// All other room routes require authentication
router.use(protect);

router.post('/',             createRoom);     // alias
router.post('/create',       createRoom);
router.post('/join',         joinRoom);
router.post('/leave',        leaveRoom);
router.post('/start',        startInterview);
router.post('/end',          endInterview);
router.post('/evaluate',     submitEvaluation);
router.get('/my-sessions',   getMySessions);  // ← new
router.post('/join-by-invite', joinByInvite);
router.post('/:roomCode/regenerate-passcode', regeneratePasscode);
router.get('/:roomCode',     getRoomDetails);

module.exports = router;
