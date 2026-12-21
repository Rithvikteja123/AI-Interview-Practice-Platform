/**
 * Handles chat messaging and typing indicators socket events.
 */
const registerChatHandlers = (io, socket, activeRooms) => {
  // Send chat message
  socket.on('send-message', ({ roomCode, message, sender, role }) => {
    if (!roomCode || !message || !sender) return;

    const code = roomCode.toUpperCase();
    
    // Broadcast message to everyone else in the room
    socket.to(code).emit('receive-message', {
      message,
      sender,
      role: role || 'candidate',
      timestamp: new Date(),
    });
  });

  // Typing start event
  socket.on('typing-start', ({ roomCode, name }) => {
    if (!roomCode || !name) return;

    const code = roomCode.toUpperCase();
    
    // Update participant isTyping state in activeRooms
    if (activeRooms[code] && activeRooms[code][socket.id]) {
      activeRooms[code][socket.id].isTyping = true;
    }

    // Broadcast user-typing status to others
    socket.to(code).emit('user-typing', {
      name,
      isTyping: true,
    });
  });

  // Typing stop event
  socket.on('typing-stop', ({ roomCode, name }) => {
    if (!roomCode || !name) return;

    const code = roomCode.toUpperCase();

    if (activeRooms[code] && activeRooms[code][socket.id]) {
      activeRooms[code][socket.id].isTyping = false;
    }

    // Broadcast user-typing status to others
    socket.to(code).emit('user-typing', {
      name,
      isTyping: false,
    });
  });
};

module.exports = registerChatHandlers;
