const crypto = require('crypto');

/**
 * Generate a random 8-character URL-safe invite token.
 * 
 * Uses crypto.randomBytes for cryptographic randomness.
 * Returns a base64url encoded string.
 *
 * @returns {string} e.g. "k7Pq9Xm2"
 */
const generateInviteToken = () => {
  return crypto.randomBytes(6).toString('base64url');
};

module.exports = generateInviteToken;
