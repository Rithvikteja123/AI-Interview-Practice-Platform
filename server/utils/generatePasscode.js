const crypto = require('crypto');
const bcrypt = require('bcryptjs');

/**
 * Generate a random 6-digit numeric passcode and its bcrypt hash.
 * 
 * Uses crypto.randomInt for cryptographic randomness.
 *
 * @returns {Promise<{plaintext: string, hash: string}>}
 */
const generatePasscode = async () => {
  // Generate a random integer between 100000 and 999999 inclusive
  const plaintext = crypto.randomInt(100000, 1000000).toString();
  
  // Hash the passcode using bcrypt
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(plaintext, salt);
  
  return { plaintext, hash };
};

module.exports = generatePasscode;
