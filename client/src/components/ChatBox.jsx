import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { Send, MessageSquare } from 'lucide-react';

const ChatBox = ({ roomCode, user }) => {
  const { chatMessages, typingUsers, sendChatMessage, sendTypingStart, sendTypingStop } = useSocket();
  const [msgInput, setMsgInput] = useState('');
  const isTypingRef = useRef(false);
  const typingTimeoutRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll on new messages or typing changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, typingUsers]);

  // Handle keypress typing events
  const handleInputChange = (e) => {
    setMsgInput(e.target.value);

    // If not marked typing, trigger socket start typing
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      sendTypingStart(roomCode, user.name);
    }

    // Reset timer
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      sendTypingStop(roomCode, user.name);
    }, 1500);
  };

  // Submit message handler
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    // Immediately stop typing indicators
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    isTypingRef.current = false;
    sendTypingStop(roomCode, user.name);

    sendChatMessage(roomCode, msgInput.trim(), user.name);
    setMsgInput('');
  };

  // Format active typing users representation (excluding self)
  const otherTypingNames = Object.keys(typingUsers).filter((name) => name !== user?.name);
  let typingDisplay = '';
  if (otherTypingNames.length > 0) {
    typingDisplay = `${otherTypingNames.join(', ')} ${otherTypingNames.length === 1 ? 'is' : 'are'} typing...`;
  }

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <MessageSquare size={16} color="var(--primary)" />
        <span className="chat-title">Group Chat</span>
      </div>

      <div className="chat-messages">
        {chatMessages.map((msg, index) => {
          const isMe = msg.sender === user?.name;
          return (
            <div key={index} className={`message-bubble-wrapper ${isMe ? 'me' : 'other'}`}>
              {!isMe && <span className="message-sender">{msg.sender}</span>}
              <div className="message-bubble">{msg.message}</div>
              <span className="message-time">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {typingDisplay && (
        <div className="typing-indicator-chat">
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <div className="typing-dot"></div>
          <span style={{ marginLeft: '6px', color: 'var(--text-secondary)' }}>{typingDisplay}</span>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="chat-input-wrapper">
        <div className="chat-input-container">
          <input
            type="text"
            placeholder="Send a message..."
            className="input-field chat-input"
            value={msgInput}
            onChange={handleInputChange}
          />
          <button type="submit" className="chat-send-btn" disabled={!msgInput.trim()}>
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox;
