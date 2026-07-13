/**
 * webrtcSocket.js — AceMock
 * Handles all WebRTC signaling (offer / answer / ice-candidate)
 * and real-time monitoring events (speaking, face, screen).
 */
const registerWebRTCHandlers = (io, socket, activeRooms) => {

  // ── WebRTC Signaling ─────────────────────────────────────────

  // Relay offer from initiator → target peer
  socket.on('webrtc-offer', ({ roomCode, offer, targetSocketId }) => {
    socket.to(targetSocketId).emit('webrtc-offer', {
      offer,
      fromSocketId: socket.id,
    });
    console.log(`📡 [${roomCode}] offer: ${socket.id} → ${targetSocketId}`);
  });

  // Relay answer back to initiator
  socket.on('webrtc-answer', ({ roomCode, answer, targetSocketId }) => {
    socket.to(targetSocketId).emit('webrtc-answer', {
      answer,
      fromSocketId: socket.id,
    });
    console.log(`📡 [${roomCode}] answer: ${socket.id} → ${targetSocketId}`);
  });

  // Relay ICE candidates
  socket.on('webrtc-ice-candidate', ({ roomCode, candidate, targetSocketId }) => {
    socket.to(targetSocketId).emit('webrtc-ice-candidate', {
      candidate,
      fromSocketId: socket.id,
    });
  });

  // Request existing peers in room (sent by new joiner to initiate connections)
  socket.on('webrtc-ready', ({ roomCode }) => {
    if (!roomCode) return;
    const code = roomCode.toUpperCase();

    // Notify all OTHER sockets in room that a new peer is ready
    socket.to(code).emit('webrtc-peer-joined', {
      socketId: socket.id,
    });
    console.log(`🤝 [${code}] peer ready: ${socket.id}`);
  });

  // ── Voice Activity ────────────────────────────────────────────

  // Broadcast speaking state to all room members
  socket.on('user-speaking', ({ roomCode, userId, isSpeaking }) => {
    if (!roomCode) return;
    const code = roomCode.toUpperCase();
    socket.to(code).emit('user-speaking', { userId, isSpeaking });
  });

  // ── Monitoring Events ─────────────────────────────────────────

  // Relay monitoring event to room (interviewer observes)
  socket.on('monitoring-event', ({ roomCode, event }) => {
    if (!roomCode || !event) return;
    const code = roomCode.toUpperCase();

    // Broadcast to all in room (interviewer sees it in Trust Score)
    io.to(code).emit('monitoring-event', {
      ...event,
      fromSocketId: socket.id,
      timestamp:    new Date(),
    });

    console.log(`🔍 [${code}] monitoring: ${event.type} from ${socket.id}`);
  });
};

module.exports = registerWebRTCHandlers;
