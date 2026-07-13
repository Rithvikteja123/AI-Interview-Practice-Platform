import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { Send, MessageSquare, Hash } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// ChatBox  (moved to components/interview/)
// Upgraded with:
//  • Unread message count badge in header
//  • Timestamp grouping (messages within 60s are grouped)
//  • Enter to send, Shift+Enter for newline
// ─────────────────────────────────────────────────────────────

const GROUPING_WINDOW_MS = 60_000; // group msgs within 1 minute

const shouldGroup = (prev, curr) => {
  if (!prev) return false;
  if (prev.sender !== curr.sender) return false;
  return new Date(curr.timestamp) - new Date(prev.timestamp) < GROUPING_WINDOW_MS;
};

const ChatBox = ({ roomCode, user }) => {
  const {
    chatMessages, typingUsers,
    sendChatMessage, sendTypingStart, sendTypingStop,
  } = useSocket();

  const [msgInput,    setMsgInput]    = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isFocused,   setIsFocused]   = useState(false);

  const isTypingRef      = useRef(false);
  const typingTimeoutRef = useRef(null);
  const chatEndRef       = useRef(null);
  const prevMsgCount     = useRef(chatMessages.length);

  // Auto-scroll + unread tracking
  useEffect(() => {
    const newMsgs = chatMessages.length - prevMsgCount.current;
    if (newMsgs > 0 && !isFocused) {
      setUnreadCount(n => n + newMsgs);
    }
    prevMsgCount.current = chatMessages.length;
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    setUnreadCount(0);
  };

  const handleInputChange = (e) => {
    setMsgInput(e.target.value);
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      sendTypingStart(roomCode, user.name);
    }
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      sendTypingStop(roomCode, user.name);
    }, 1500);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    const trimmed = msgInput.trim();
    if (!trimmed) return;

    clearTimeout(typingTimeoutRef.current);
    isTypingRef.current = false;
    sendTypingStop(roomCode, user.name);

    sendChatMessage(roomCode, trimmed, user.name);
    setMsgInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const otherTyping = Object.keys(typingUsers).filter(n => n !== user?.name);
  const typingText  = otherTyping.length > 0
    ? `${otherTyping.join(', ')} ${otherTyping.length === 1 ? 'is' : 'are'} typing…`
    : '';

  return (
    <div className="chat-panel">
      {/* Header */}
      <div className="chat-header">
        <MessageSquare size={15} color="var(--primary)" />
        <span className="chat-title">Chat</span>
        {unreadCount > 0 && (
          <span className="chat-unread-badge">{unreadCount}</span>
        )}
      </div>

      {/* Messages */}
      <div
        className="chat-messages"
        onFocus={handleFocus}
        onClick={handleFocus}
        tabIndex={-1}
      >
        {chatMessages.map((msg, index) => {
          const isMe     = msg.sender === user?.name;
          const prev     = chatMessages[index - 1] || null;
          const grouped  = shouldGroup(prev, msg);

          return (
            <div
              key={index}
              className={`message-bubble-wrapper ${isMe ? 'me' : 'other'} ${grouped ? 'grouped' : ''}`}
            >
              {!isMe && !grouped && (
                <span className="message-sender">{msg.sender}</span>
              )}
              <div className="message-bubble">{msg.message}</div>
              {!grouped && (
                <span className="message-time">
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </div>

      {/* Typing indicator */}
      {typingText && (
        <div className="typing-indicator-chat">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
          <span style={{ marginLeft: '6px' }}>{typingText}</span>
        </div>
      )}

      {/* Input */}
      <form onSubmit={handleSendMessage} className="chat-input-wrapper">
        <div className="chat-input-container">
          <input
            type="text"
            id="chat-input"
            placeholder="Message…"
            className="input-field chat-input"
            value={msgInput}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onFocus={handleFocus}
            autoComplete="off"
          />
          <button
            type="submit"
            id="chat-send-btn"
            className="chat-send-btn"
            disabled={!msgInput.trim()}
            aria-label="Send message"
          >
            <Send size={15} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default ChatBox;
