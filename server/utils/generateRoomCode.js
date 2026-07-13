/**
 * Generate a random 6-character alphanumeric room code.
 *
 * Uses uppercase letters + digits (36 chars).
 * 36^6 = ~2.18 billion possible codes — collision probability
 * is negligible at any reasonable scale. If it does collide,
 * the controller retries with a new code.
 *
 * @returns {string} e.g. "A7KD92"
 */
const generateRoomCode = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

module.exports = generateRoomCode;
