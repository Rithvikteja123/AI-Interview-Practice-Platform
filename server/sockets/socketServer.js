const { Server } = require('socket.io');
const registerRoomHandlers = require('./roomSocket');
const registerEditorHandlers = require('./editorSocket');
const registerChatHandlers = require('./chatSocket');
const registerWebRTCHandlers = require('./webrtcSocket');

// Global in-memory store for tracking room participants
// Format: { [roomCode]: { [socketId]: { userId, name, isTyping } } }
const activeRooms = {};

const initSocket = (server) => {
  const allowedOrigins = Array.from(new Set([
    process.env.CLIENT_URL,
    'http://localhost:5173',
    'http://localhost:5175',
  ].filter(Boolean)));

  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Register modular events
    registerRoomHandlers(io, socket, activeRooms);
    registerEditorHandlers(io, socket, activeRooms);
    registerChatHandlers(io, socket, activeRooms);
    registerWebRTCHandlers(io, socket, activeRooms);

    // General disconnect listener for cleanup
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
      
      // Clean up user from any room they were in
      for (const roomCode in activeRooms) {
        if (activeRooms[roomCode][socket.id]) {
          const user = activeRooms[roomCode][socket.id];
          delete activeRooms[roomCode][socket.id];

          // If room is empty, we can clean up the in-memory record
          if (Object.keys(activeRooms[roomCode]).length === 0) {
            delete activeRooms[roomCode];
          } else {
            // Otherwise, inform others
            io.to(roomCode).emit('user-left', {
              userId: user.userId,
              name: user.name,
              participants: Object.values(activeRooms[roomCode]),
            });
          }
        }
      }
    });
  });

  return io;
};

module.exports = { initSocket };
