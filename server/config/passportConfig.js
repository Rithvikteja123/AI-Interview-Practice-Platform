const passport = require('passport');
const axios    = require('axios');
const User     = require('../models/User');
const { Op }   = require('sequelize');

// ── Google OAuth 2.0 constants ──────────────────────────
const GOOGLE_AUTH_URL    = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL   = 'https://oauth2.googleapis.com/token';
const GOOGLE_USERINFO_URL = 'https://www.googleapis.com/oauth2/v3/userinfo';

/**
 * Build the Google OAuth consent-screen redirect URL.
 */
function getGoogleAuthURL(role = 'candidate') {
  const params = new URLSearchParams({
    client_id:     process.env.GOOGLE_CLIENT_ID,
    redirect_uri:  process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback',
    response_type: 'code',
    scope:         'profile email',
    access_type:   'offline',
    prompt:        'consent',
    state:         JSON.stringify({ role }),
  });
  return `${GOOGLE_AUTH_URL}?${params.toString()}`;
}

/**
 * Exchange the authorization code for tokens, then fetch the user profile.
 * Returns a normalized user object (created or found in MySQL).
 */
async function handleGoogleCallback(code, role = 'candidate') {
  // 1. Exchange code → tokens
  const { data: tokenData } = await axios.post(GOOGLE_TOKEN_URL, {
    code,
    client_id:     process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    redirect_uri:  process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5001/api/auth/google/callback',
    grant_type:    'authorization_code',
  });

  const { access_token } = tokenData;
  if (!access_token) {
    throw new Error('No access token returned from Google');
  }

  // 2. Fetch user profile
  const { data: profile } = await axios.get(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${access_token}` },
  });

  const email        = profile.email;
  const name         = profile.name || 'Google User';
  const profileImage = profile.picture || '';
  const googleId     = profile.sub;

  if (!email) {
    throw new Error('No email returned from Google');
  }

  // 3. Find or create user in MySQL
  let user = await User.findOne({ where: { [Op.or]: [{ googleId }, { email }] } });

  if (user) {
    // Upgrade legacy user if they previously registered with email/pass
    if (!user.googleId) {
      user.googleId     = googleId;
      user.provider     = 'google';
      user.profileImage = user.profileImage || profileImage;
      await user.save();
    }
  } else {
    // Create brand-new Google user (no password required)
    user = await User.create({
      name,
      email,
      googleId,
      provider:     'google',
      profileImage,
      role:         role || 'candidate',
    });
  }

  return user;
}

// Passport still needs serialize/deserialize for session-based flows
// (used only if other strategies need it later)
passport.serializeUser((user, done) => done(null, user.id.toString()));
passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findByPk(id);
    done(null, user);
  } catch (err) {
    done(err, null);
  }
});

module.exports = { passport, getGoogleAuthURL, handleGoogleCallback };
