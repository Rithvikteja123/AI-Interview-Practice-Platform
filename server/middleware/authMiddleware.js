const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware.
 *
 * Expects the token in the Authorization header as:
 *   Authorization: Bearer <token>
 *
 * On success, attaches the decoded user payload to req.user
 * so downstream handlers can access req.user.id.
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // ── Extract token from header ───────────────────
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      res.status(401);
      throw new Error('Not authorized — no token provided');
    }

    // ── Verify token ────────────────────────────────
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ── Confirm user still exists ───────────────────
    const user = await User.findByPk(decoded.id);
    if (!user) {
      res.status(401);
      throw new Error('Not authorized — user no longer exists');
    }

    req.user = decoded;
    next();
  } catch (error) {
    // Handle JWT-specific errors with clear messages
    if (error.name === 'JsonWebTokenError') {
      res.status(401);
      return next(new Error('Not authorized — invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      res.status(401);
      return next(new Error('Not authorized — token expired'));
    }
    next(error);
  }
};

module.exports = { protect };
