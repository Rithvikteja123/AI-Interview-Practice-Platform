const express   = require('express');
const { passport, getGoogleAuthURL, handleGoogleCallback } = require('../config/passportConfig');
const { register, login, getMe, googleCallback } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ── Local Auth ───────────────────────────────────────
router.post('/register', register);
router.post('/login',    login);

// Step 1: Redirect user to Google's consent screen
router.get('/google', (req, res) => {
  const role = req.query.role || 'candidate';
  res.redirect(getGoogleAuthURL(role));
});

// Step 2: Google redirects back here after consent
router.get('/google/callback', async (req, res) => {
  const { code, state, error } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5175';

  if (error || !code) {
    return res.redirect(`${clientUrl}/login?error=google_failed`);
  }

  try {
    let role = 'candidate';
    if (state) {
      try {
        const parsed = typeof state === 'string' ? JSON.parse(decodeURIComponent(state)) : state;
        if (parsed && parsed.role) role = parsed.role;
      } catch (_) {}
    }

    const user = await handleGoogleCallback(code, role);
    req.user = user;
    googleCallback(req, res);
  } catch (err) {
    console.error('Google OAuth error:', err.response?.data || err.message);
    res.redirect(`${clientUrl}/login?error=google_failed`);
  }
});

// ── Protected ────────────────────────────────────────
router.get('/me', protect, getMe);

module.exports = router;
