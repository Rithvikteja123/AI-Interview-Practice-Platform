const User          = require('../models/User');
const generateToken = require('../utils/generateToken');

/**
 * @desc    Register a new user (email/password)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Please provide name, email, and password');
    }

    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      res.status(409);
      throw new Error('A user with this email already exists');
    }

    const user = await User.create({
      name,
      email,
      password,
      role:     role || 'candidate',
      provider: 'local',
    });

    res.status(201).json({
      success: true,
      token: generateToken(user.id),
      user: {
        id:           user.id,
        name:         user.name,
        email:        user.email,
        role:         user.role,
        provider:     user.provider,
        profileImage: user.profileImage,
        createdAt:    user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user & return token (email/password)
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.scope('withPassword').findOne({ where: { email } });
    if (!user) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (user.provider === 'google') {
      res.status(400);
      throw new Error('This account uses Google Sign-In. Please click "Sign in with Google".');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    const token = generateToken(user.id);

    res.status(200).json({
      success: true,
      token,
      user: {
        id:           user.id,
        name:         user.name,
        email:        user.email,
        role:         user.role,
        provider:     user.provider,
        profileImage: user.profileImage,
        createdAt:    user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current logged-in user's profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    res.status(200).json({
      success: true,
      user: {
        id:           user.id,
        name:         user.name,
        email:        user.email,
        role:         user.role,
        provider:     user.provider,
        profileImage: user.profileImage,
        createdAt:    user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Google OAuth 2.0 callback handler
 * @route   GET /api/auth/google/callback  (called by Passport after Google redirects)
 * @access  Public
 *
 * Passport has already verified the Google token and set req.user.
 * We just need to issue a JWT and redirect the client to /auth/callback.
 */
const googleCallback = (req, res) => {
  try {
    const user  = req.user;
    const token = generateToken(user.id);

    const userPayload = encodeURIComponent(JSON.stringify({
      id:           user.id,
      name:         user.name,
      email:        user.email,
      role:         user.role,
      provider:     user.provider || 'google',
      profileImage: user.profileImage,
      createdAt:    user.createdAt,
    }));

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5175';

    // Redirect to client auth callback with token + user in query params
    res.redirect(`${clientUrl}/auth/callback?token=${token}&user=${userPayload}`);
  } catch (err) {
    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5175';
    res.redirect(`${clientUrl}/login?error=callback_failed`);
  }
};

module.exports = { register, login, getMe, googleCallback };
