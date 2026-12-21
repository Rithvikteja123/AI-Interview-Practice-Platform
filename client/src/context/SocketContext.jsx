import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { socket } from '../socket/socket';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [participants, setParticipants] = useState([]);
  const [code, setCode] = useState('// Welcome to AceMock! Start coding here...\n');
  const [chatMessages, setChatMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState({});
  const [runResult, setRunResult] = useState(null);

  // Use a ref to persist session info across potential disconnect/reconnect events
  const sessionInfoRef = useRef(null);

  useEffect(() => {
    const handleConnect = () => {
      setIsConnected(true);
      if (sessionInfoRef.current) {
        console.log('🔄 Socket reconnected! Automatic re-join to room:', sessionInfoRef.current.roomCode);
        socket.emit('join-room', sessionInfoRef.current);
      }
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    // Register connection state listeners
    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);

    // Register active room presence synchronization
    socket.on('user-joined', ({ participants: updatedParticipants }) => {
      setParticipants(updatedParticipants);
    });

    socket.on('user-left', ({ participants: updatedParticipants }) => {
      setParticipants(updatedParticipants);
    });

    // Register collaborative code updates
    socket.on('receive-code', (newCode) => {
      setCode(newCode);
    });

    // Register chat message delivery
    socket.on('receive-message', (messageObj) => {
      setChatMessages((prev) => [...prev, messageObj]);
    });

    // Register typing state notifications
    socket.on('user-typing', ({ name, isTyping }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        if (isTyping) {
          next[name] = true;
        } else {
          delete next[name];
        }
        return next;
      });
    });

    // Register code execution result
    socket.on('run-result', (data) => {
      setRunResult(data);
    });

    return () => {
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('receive-code');
      socket.off('receive-message');
      socket.off('user-typing');
      socket.off('run-result');
    };
  }, []);

  // Room Join
  const joinRoom = (roomCode, userId, name, role) => {
    const payload = { roomCode, userId, name, role };
    sessionInfoRef.current = payload;

    if (!socket.connected) {
      socket.connect();
    }
    socket.emit('join-room', payload);
  };

  // Room Leave
  const leaveRoom = (roomCode) => {
    socket.emit('leave-room', { roomCode });
    socket.disconnect();
    sessionInfoRef.current = null;
    
    // Reset states
    setParticipants([]);
    setCode('// Welcome to AceMock! Start coding here...\n');
    setChatMessages([]);
    setTypingUsers({});
    setRunResult(null);
  };

  // Collaborative Code Edit
  const sendCodeChange = (roomCode, newCode) => {
    setCode(newCode);
    socket.emit('code-change', { roomCode, code: newCode });
  };

  // Send Chat Message
  const sendChatMessage = (roomCode, message, sender, role = 'candidate') => {
    const messageObj = {
      message,
      sender,
      role,
      timestamp: new Date(),
    };
    setChatMessages((prev) => [...prev, messageObj]);
    socket.emit('send-message', { roomCode, message, sender, role });
  };

  // Send Typing Indicators
  const sendTypingStart = (roomCode, name) => {
    socket.emit('typing-start', { roomCode, name });
  };

  const sendTypingStop = (roomCode, name) => {
    socket.emit('typing-stop', { roomCode, name });
  };

  // Broadcast code execution result
  const broadcastRunResult = (roomCode, result, user, isSubmit) => {
    setRunResult({ result, user, isSubmit });
    socket.emit('run-code', { roomCode, result, user, isSubmit });
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        participants,
        code,
        setCode,
        chatMessages,
        typingUsers,
        runResult,
        setRunResult,
        joinRoom,
        leaveRoom,
        sendCodeChange,
        sendChatMessage,
        sendTypingStart,
        sendTypingStop,
        broadcastRunResult,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};
