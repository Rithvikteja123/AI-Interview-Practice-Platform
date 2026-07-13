const jwt = require('jsonwebtoken');

/**
 * Generate a signed JWT for a given user ID.
 *
 * The token payload contains only the user's MongoDB _id.
 * Expiry is set to 7 days — long enough for a reasonable session,
 * short enough to limit damage if a token leaks.
 *
 * @param {string} userId - The MongoDB ObjectId of the user.
 * @returns {string} Signed JWT string.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

module.exports = generateToken;
