const express   = require('express');
const { passport, getGoogleAuthURL, handleGoogleCallback } = require('../config/passportConfig');
const { register, login, getMe, googleCallback } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ── Local Auth ───────────────────────────────────────
router.post('/register', register);
router.post('/login',    login);

// ── Google OAuth 2.0 (Manual — no passport-google-oauth20) ──
// Step 1: Redirect user to Google's consent screen
router.get('/google', (req, res) => {
  res.redirect(getGoogleAuthURL());
});

// Step 2: Google redirects back here after consent
router.get('/google/callback', async (req, res) => {
  const { code, error } = req.query;
  const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';

  if (error || !code) {
    return res.redirect(`${clientUrl}/login?error=google_failed`);
  }

  try {
    const user = await handleGoogleCallback(code);
    // Attach user to req so the googleCallback controller can issue a JWT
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
