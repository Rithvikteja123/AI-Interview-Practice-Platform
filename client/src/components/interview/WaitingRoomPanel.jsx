import React from 'react';
import { UserPlus, Check, X } from 'lucide-react';

export default function WaitingRoomPanel({ pendingUsers, onAdmit, onReject }) {
  if (!pendingUsers || pendingUsers.length === 0) return null;

  return (
    <div className="waiting-room-panel glass" style={{
      position: 'absolute',
      top: '80px',
      right: '20px',
      width: '320px',
      zIndex: 50,
      borderRadius: '8px',
      border: '1px solid var(--border-glow)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      overflow: 'hidden'
    }}>
      <div style={{
        padding: '0.75rem 1rem',
        borderBottom: '1px solid var(--border-glow)',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem',
        background: 'rgba(20, 184, 166, 0.1)'
      }}>
        <UserPlus size={18} color="#14b8a6" />
        <h4 style={{ margin: 0, fontSize: '0.9rem', color: '#14b8a6' }}>Waiting Room ({pendingUsers.length})</h4>
      </div>
      
      <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
        {pendingUsers.map(user => (
          <div key={user.socketId} style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem 1rem',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'var(--bg-tertiary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '0.8rem', fontWeight: 'bold'
              }}>
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <span style={{ fontSize: '0.85rem' }}>{user.name}</span>
            </div>
            
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                onClick={() => onReject(user)}
                title="Reject"
                style={{
                  background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444',
                  border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '4px',
                  width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={14} />
              </button>
              <button 
                onClick={() => onAdmit(user)}
                title="Admit"
                style={{
                  background: 'rgba(20, 184, 166, 0.1)', color: '#14b8a6',
                  border: '1px solid rgba(20, 184, 166, 0.2)', borderRadius: '4px',
                  width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer'
                }}
              >
                <Check size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
