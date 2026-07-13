const express = require('express');
const router = express.Router();
const judgeController = require('../controllers/judgeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/run', protect, judgeController.runCode);
router.post('/submit', protect, judgeController.submitCode);
router.get('/history/:roomId', protect, judgeController.getRoomSubmissions);

module.exports = router;
