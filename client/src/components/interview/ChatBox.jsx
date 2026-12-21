import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { Send, MessageSquare, Briefcase, GraduationCap, ChevronDown } from 'lucide-react';

// ─────────────────────────────────────────────────────────────
// ChatBox — Real-time interview chat
//  • Role-differentiated messages (interviewer vs candidate/student)
//  • Unread badge, typing indicators, message grouping
//  • Collapsible panel with smooth animation
// ─────────────────────────────────────────────────────────────

const GROUPING_WINDOW_MS = 60_000;

const shouldGroup = (prev, curr) => {
  if (!prev) return false;
  if (prev.sender !== curr.sender) return false;
  return new Date(curr.timestamp) - new Date(prev.timestamp) < GROUPING_WINDOW_MS;
};

const getRoleIcon = (senderRole) => {
  if (senderRole === 'interviewer') return <Briefcase size={10} />;
  return <GraduationCap size={10} />;
};

const getRoleLabel = (senderRole) => {
  if (senderRole === 'interviewer') return 'Interviewer';
  return 'Student';
};

const getRoleColor = (senderRole) => {
  if (senderRole === 'interviewer') return '#8b5cf6';
  return '#0ea5e9';
};

const ChatBox = ({ roomCode, user }) => {
  const {
    chatMessages, typingUsers,
    sendChatMessage, sendTypingStart, sendTypingStop,
  } = useSocket();

  const [msgInput,    setMsgInput]    = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [isFocused,   setIsFocused]   = useState(false);
  const [collapsed,   setCollapsed]   = useState(false);

  const isTypingRef      = useRef(false);
  const typingTimeoutRef = useRef(null);
  const chatEndRef       = useRef(null);
  const prevMsgCount     = useRef(chatMessages.length);

  const userRole = user?.role || 'candidate';

  // Auto-scroll + unread tracking
  useEffect(() => {
    const newMsgs = chatMessages.length - prevMsgCount.current;
    if (newMsgs > 0 && (!isFocused || collapsed)) {
      setUnreadCount(n => n + newMsgs);
    }
    prevMsgCount.current = chatMessages.length;
    if (!collapsed) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isFocused, collapsed]);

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

    // Attach role to message
    sendChatMessage(roomCode, trimmed, user.name, userRole);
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

  const toggleCollapse = () => {
    setCollapsed(v => !v);
    if (collapsed) setUnreadCount(0);
  };

  return (
    <div className={`chat-panel ${collapsed ? 'chat-panel--collapsed' : ''}`}>
      {/* Header */}
      <div className="chat-header" onClick={toggleCollapse} style={{ cursor: 'pointer' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MessageSquare size={15} color="var(--primary)" />
          <span className="chat-title">Chat</span>
          {/* Role badge */}
          <span
            className="chat-role-badge"
            style={{
              background: userRole === 'interviewer'
                ? 'rgba(139,92,246,0.15)'
                : 'rgba(14,165,233,0.15)',
              color: getRoleColor(userRole),
              borderColor: userRole === 'interviewer'
                ? 'rgba(139,92,246,0.3)'
                : 'rgba(14,165,233,0.3)',
            }}
          >
            {getRoleIcon(userRole)}
            {getRoleLabel(userRole)}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          {unreadCount > 0 && (
            <span className="chat-unread-badge">{unreadCount}</span>
          )}
          <ChevronDown
            size={14}
            color="var(--text-muted)"
            style={{
              transform: collapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          />
        </div>
      </div>

      {/* Body — hidden when collapsed */}
      {!collapsed && (
        <>
          {/* Messages */}
          <div
            className="chat-messages"
            onFocus={handleFocus}
            onClick={handleFocus}
            tabIndex={-1}
          >
            {chatMessages.length === 0 && (
              <div className="chat-empty">
                <MessageSquare size={28} color="var(--text-muted)" strokeWidth={1.2} />
                <p>No messages yet.<br />Start the conversation!</p>
              </div>
            )}
            {chatMessages.map((msg, index) => {
              const isMe    = msg.sender === user?.name;
              const prev    = chatMessages[index - 1] || null;
              const grouped = shouldGroup(prev, msg);
              const msgRole = msg.role || 'candidate';
              const roleColor = getRoleColor(msgRole);

              return (
                <div
                  key={index}
                  className={`message-bubble-wrapper ${isMe ? 'me' : 'other'} ${grouped ? 'grouped' : ''}`}
                >
                  {!isMe && !grouped && (
                    <div className="message-sender-row">
                      <span
                        className="message-role-chip"
                        style={{ background: `${roleColor}18`, color: roleColor, borderColor: `${roleColor}30` }}
                      >
                        {getRoleIcon(msgRole)}
                        {msg.sender}
                      </span>
                    </div>
                  )}
                  <div
                    className="message-bubble"
                    style={isMe ? {
                      background: userRole === 'interviewer'
                        ? 'linear-gradient(135deg, rgba(99,102,241,0.85), rgba(139,92,246,0.85))'
                        : 'linear-gradient(135deg, rgba(14,165,233,0.85), rgba(99,102,241,0.85))',
                    } : {}}
                  >
                    {msg.message}
                  </div>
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
                placeholder={`Message as ${getRoleLabel(userRole)}…`}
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
                style={{
                  background: msgInput.trim()
                    ? (userRole === 'interviewer'
                        ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
                        : 'linear-gradient(135deg, #0ea5e9, #6366f1)')
                    : undefined,
                }}
              >
                <Send size={15} />
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default ChatBox;
