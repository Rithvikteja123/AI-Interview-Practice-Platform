import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LogIn, Hash, AlertCircle, ArrowRight } from 'lucide-react';
import AppLayout    from '../components/layout/AppLayout';
import { roomsAPI } from '../services/api';

export default function JoinMeeting() {
  const navigate          = useNavigate();
  const [searchParams]    = useSearchParams();
  const [roomCode, setRoomCode] = useState('');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');

  // Pre-fill from URL e.g. /join?code=A8F4XK
  useEffect(() => {
    const code = searchParams.get('code');
    if (code) setRoomCode(code.toUpperCase());
  }, []);

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!roomCode.trim()) return;
    setError('');
    setLoading(true);
    try {
      const data = await roomsAPI.join(roomCode.trim().toUpperCase());
      navigate(`/room/${data.room.roomCode}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Join Interview</h1>
            <p className="page-subtitle">Enter a room code to join an existing session</p>
          </div>
        </div>

        <div className="join-page-wrap">
          <div className="join-card glass">
            <div className="join-card__icon">
              <LogIn size={32} color="#14b8a6" />
            </div>
            <h2 className="join-card__title">Enter Room Code</h2>
            <p className="join-card__sub">Get the 6-character code from your interviewer</p>

            {error && (
              <div className="auth-error" role="alert">
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <form onSubmit={handleJoin} noValidate style={{ width: '100%' }}>
              <div className="join-input-wrap">
                <Hash size={18} className="join-input-icon" />
                <input
                  id="input-join-code"
                  type="text"
                  placeholder="A8F4XK"
                  className="input-field join-input"
                  value={roomCode}
                  onChange={e => setRoomCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  maxLength={6}
                  autoComplete="off"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                id="btn-join-submit"
                disabled={loading || roomCode.length < 4}
                className="gradient-btn"
                style={{ width: '100%', justifyContent: 'center', marginTop: '1.5rem' }}
              >
                {loading ? 'Joining…' : 'Join Interview'}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="join-card__or">
              <span>or join via link</span>
            </div>
            <p className="join-card__url-hint">
              acemock.live/join?code=<strong>ROOMCODE</strong>
            </p>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
