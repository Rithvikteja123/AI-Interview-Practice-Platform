import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LogIn, Hash, AlertCircle, ArrowRight, Loader2, Clock, User } from 'lucide-react';
import AppLayout    from '../components/layout/AppLayout';
import { roomsAPI } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

export default function JoinByInvite() {
  const { inviteToken } = useParams();
  const navigate = useNavigate();
  const { socket } = useSocket();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const [passcode, setPasscode] = useState('');
  const [status, setStatus] = useState('initial'); // 'initial' | 'waiting' | 'admitted'

  useEffect(() => {
    const fetchPreview = async () => {
      try {
        const data = await roomsAPI.invitePreview(inviteToken);
        setPreview(data.room);
      } catch (err) {
        setError(err.message || 'Invalid or expired invite link.');
      } finally {
        setLoading(false);
      }
    };
    fetchPreview();
  }, [inviteToken]);

  useEffect(() => {
    if (status === 'waiting') {
      const handleAdmitted = ({ roomCode }) => {
        setStatus('admitted');
        navigate(`/room/${roomCode}`);
      };
      
      const handleRejected = () => {
        setStatus('initial');
        setError('Your request to join was declined by the host.');
      };

      socket.on('participant-admitted', handleAdmitted);
      socket.on('participant-rejected', handleRejected);
      
      return () => {
        socket.off('participant-admitted', handleAdmitted);
        socket.off('participant-rejected', handleRejected);
      };
    }
  }, [status, navigate, socket]);

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    setJoining(true);
    
    try {
      const data = await roomsAPI.joinByInvite({ inviteToken, passcode });
      
      if (data.status === 'admitted') {
        setStatus('admitted');
        navigate(`/room/${data.room.roomCode}`);
      } else if (data.status === 'waiting') {
        setStatus('waiting');
        // Let host know we are here
        socket.emit('join-request', { 
          roomCode: data.room.roomCode, 
          user: { _id: user._id || user.id, name: user.name, profileImage: user.profileImage } 
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to join meeting.');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="page-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Loader2 size={32} className="animate-spin text-primary" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Join Interview</h1>
            <p className="page-subtitle">You've been invited to a technical interview</p>
          </div>
        </div>

        <div className="join-page-wrap">
          <div className="join-card glass" style={{ maxWidth: '450px' }}>
            {status === 'waiting' ? (
              <div style={{ textAlign: 'center', padding: '2rem 1rem' }}>
                <Loader2 size={48} className="animate-spin text-primary" style={{ margin: '0 auto 1.5rem' }} />
                <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: 'var(--text)' }}>Waiting in the lobby</h2>
                <p style={{ color: 'var(--text-secondary)' }}>The host has been notified that you are waiting. Please hold on.</p>
              </div>
            ) : error && !preview ? (
              <div className="auth-error" role="alert" style={{ marginBottom: 0 }}>
                <AlertCircle size={14} />
                {error}
              </div>
            ) : (
              <>
                <div style={{ marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border-glow)' }}>
                  <h2 style={{ fontSize: '1.25rem', margin: '0 0 1rem 0', color: 'var(--text)' }}>
                    {preview?.title || 'AceMock Interview'}
                  </h2>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={16} /> Hosted by {preview?.host?.name || 'Unknown'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Clock size={16} /> {preview?.scheduledDuration || 45} minutes
                    </div>
                  </div>
                </div>

                {error && (
                  <div className="auth-error" role="alert" style={{ marginBottom: '1rem' }}>
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}

                <form onSubmit={handleJoin} noValidate style={{ width: '100%' }}>
                  {preview?.requiresPasscode && (
                    <div className="join-input-wrap">
                      <Hash size={18} className="join-input-icon" />
                      <input
                        type="text"
                        placeholder="6-digit passcode"
                        className="input-field join-input"
                        value={passcode}
                        onChange={e => setPasscode(e.target.value.replace(/\D/g, ''))}
                        maxLength={6}
                        autoComplete="off"
                        autoFocus
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={joining || (preview?.requiresPasscode && passcode.length !== 6)}
                    className="gradient-btn"
                    style={{ width: '100%', justifyContent: 'center', marginTop: preview?.requiresPasscode ? '1.5rem' : '0' }}
                  >
                    {joining ? 'Joining...' : 'Ask to Join'}
                    {!joining && <ArrowRight size={16} />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
