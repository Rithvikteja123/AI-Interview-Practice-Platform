// In-memory store for buffered timeline changes
// Format: { [roomCode]: [{ timestamp, user, code }] }
const activeTimelines = {};

// In-memory store for active debounce timers per socket
// Format: { [socketId]: setTimeoutRef }
const debounceTimers = {};

const registerEditorHandlers = (io, socket, activeRooms) => {
  socket.on('code-change', ({ roomCode, code }) => {
    if (!roomCode) return;

    const codeUpper = roomCode.toUpperCase();
    
    // Broadcast the new code to all other participants in the room
    socket.to(codeUpper).emit('receive-code', code);

    // Retrieve active user info from session
    const roomState = activeRooms[codeUpper];
    const userState = roomState ? roomState[socket.id] : null;
    if (!userState) return;

    // Clear existing debounce timer for this socket
    if (debounceTimers[socket.id]) {
      clearTimeout(debounceTimers[socket.id]);
    }

    // Debounce timeline snapshot to avoid spamming the DB on every single keystroke.
    // Captures a snapshot 1.5 seconds after typing pauses.
    debounceTimers[socket.id] = setTimeout(() => {
      if (!activeTimelines[codeUpper]) {
        activeTimelines[codeUpper] = [];
      }

      // Add a snapshot of code state
      activeTimelines[codeUpper].push({
        timestamp: new Date(),
        user: userState.userId,
        code,
      });

      console.log(`📝 Captured timeline snapshot for room ${codeUpper} by user ${userState.name}`);
      delete debounceTimers[socket.id];
    }, 1500);
  });

  // Broadcast code execution result to the room
  socket.on('run-code', ({ roomCode, result, user, isSubmit }) => {
    if (!roomCode) return;
    socket.to(roomCode.toUpperCase()).emit('run-result', { result, user, isSubmit });
  });

  // Handle socket cleanup on disconnect
  socket.on('disconnect', () => {
    if (debounceTimers[socket.id]) {
      clearTimeout(debounceTimers[socket.id]);
      delete debounceTimers[socket.id];
    }
  });
};

// Retrieve in-memory timeline for a finished room
const getTimeline = (roomCode) => {
  if (!roomCode) return [];
  return activeTimelines[roomCode.toUpperCase()] || [];
};

// Clear room timeline once persisted
const clearTimeline = (roomCode) => {
  if (!roomCode) return;
  delete activeTimelines[roomCode.toUpperCase()];
};

module.exports = registerEditorHandlers;
module.exports.getTimeline = getTimeline;
module.exports.clearTimeline = clearTimeline;
