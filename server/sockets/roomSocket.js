/**
 * Handles room membership (join/leave) socket events.
 */
const Room = require('../models/Room');

const registerRoomHandlers = (io, socket, activeRooms) => {
  // Join room event
  socket.on('join-room', ({ roomCode, userId, name, role }) => {
    if (!roomCode || !userId || !name) return;

    const code = roomCode.toUpperCase();
    socket.join(code);

    // Initialize room entry if not exists
    if (!activeRooms[code]) {
      activeRooms[code] = {};
    }

    // Add user registration
    activeRooms[code][socket.id] = {
      userId,
      name,
      role: role || 'candidate',
      isTyping: false,
      socketId: socket.id,
    };

    console.log(`👤 User ${name} (${userId}, ${role || 'candidate'}) joined room ${code}`);

    // Broadcast updated list of online participants to the room
    io.to(code).emit('user-joined', {
      userId,
      name,
      role: role || 'candidate',
      participants: Object.values(activeRooms[code]),
    });
  });

  // Explicit leave room event
  socket.on('leave-room', ({ roomCode }) => {
    if (!roomCode) return;

    const code = roomCode.toUpperCase();
    
    if (activeRooms[code] && activeRooms[code][socket.id]) {
      const user = activeRooms[code][socket.id];
      delete activeRooms[code][socket.id];
      socket.leave(code);

      console.log(`👤 User ${user.name} left room ${code}`);

      if (Object.keys(activeRooms[code]).length === 0) {
        delete activeRooms[code];
      } else {
        io.to(code).emit('user-left', {
          userId: user.userId,
          name: user.name,
          participants: Object.values(activeRooms[code]),
        });
      }
    }
  });
  // Change Problem event
  socket.on('change-problem', async ({ roomCode, problemIndex }) => {
    if (!roomCode || problemIndex === undefined) return;
    
    const code = roomCode.toUpperCase();
    
    try {
      // Update room state in database
      const room = await Room.findOne({ code });
      if (room) {
        // Validate index is within bounds
        if (problemIndex >= 0 && problemIndex < room.problems.length) {
          room.currentProblemIndex = problemIndex;
          await room.save();
          
          // Broadcast to all users in the room
          io.to(code).emit('problem-changed', { currentProblemIndex: problemIndex });
        }
      }
    } catch (err) {
      console.error(`Error changing problem for room ${code}:`, err);
    }
  });

  // ── Waiting Room Events ──────────────────────────

  socket.on('join-request', ({ roomCode, user }) => {
    if (!roomCode || !user) return;
    const code = roomCode.toUpperCase();
    socket.join(code);
    // Notify everyone in the room (only host UI will show it)
    io.to(code).emit('join-request', { user, socketId: socket.id });
  });

  socket.on('admit-participant', async ({ roomCode, userId, socketId, hostId }) => {
    if (!roomCode || !userId) return;
    const code = roomCode.toUpperCase();
    
    try {
      const room = await Room.findOne({ roomCode: code });
      if (room && room.host.toString() === hostId) {
        // Move from pending to admitted
        room.pendingParticipants = room.pendingParticipants.filter(id => id.toString() !== userId);
        
        if (!room.admittedParticipants.includes(userId)) {
          room.admittedParticipants.push(userId);
        }
        if (!room.participants.includes(userId)) {
          room.participants.push(userId);
        }
        
        await room.save();
        io.to(socketId).emit('participant-admitted', { roomCode: code });
      }
    } catch (err) {
      console.error('Error admitting participant:', err);
    }
  });

  socket.on('reject-participant', async ({ roomCode, userId, socketId, hostId }) => {
    if (!roomCode || !userId) return;
    const code = roomCode.toUpperCase();
    
    try {
      const room = await Room.findOne({ roomCode: code });
      if (room && room.host.toString() === hostId) {
        room.pendingParticipants = room.pendingParticipants.filter(id => id.toString() !== userId);
        await room.save();
        
        io.to(socketId).emit('participant-rejected', { roomCode: code });
      }
    } catch (err) {
      console.error('Error rejecting participant:', err);
    }
  });
};

module.exports = registerRoomHandlers;
