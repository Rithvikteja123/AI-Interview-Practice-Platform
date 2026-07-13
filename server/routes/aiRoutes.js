const express = require('express');
const { getInterviewerSuggestion, getPostInterviewReport } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Simple in-memory rate limiter to protect Gemini API quota
const rateLimit = {};
const aiRateLimiter = (limit = 10, windowMs = 60000) => {
  return (req, res, next) => {
    const key = req.user?.id || req.ip;
    const now = Date.now();

    if (!rateLimit[key]) {
      rateLimit[key] = [];
    }

    // Filter timestamps
    rateLimit[key] = rateLimit[key].filter(time => now - time < windowMs);

    if (rateLimit[key].length >= limit) {
      return res.status(429).json({
        success: false,
        message: 'Too many AI requests. Please wait a moment before trying again.'
      });
    }

    rateLimit[key].push(now);
    next();
  };
};

// All AI routes require authentication
router.use(protect);

// Interviewer Copilot (Suggest questions/hints) - limit to 15 per min
router.post('/interviewer-suggestion', aiRateLimiter(15, 60000), getInterviewerSuggestion);

// Post-Interview Session Report - limit to 5 per min
router.post('/sessions/:sessionId/report', aiRateLimiter(5, 60000), getPostInterviewReport);

module.exports = router;
