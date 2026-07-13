import React, { useState } from 'react';
import { User, Mail, Shield, Calendar, Edit2, Check, X } from 'lucide-react';
import AppLayout      from '../components/layout/AppLayout';
import { useAuth }    from '../context/AuthContext';
import { authAPI }    from '../services/api';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [editing,  setEditing]  = useState(false);
  const [name,     setName]     = useState(user?.name || '');
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState('');

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  const handleSave = async () => {
    if (!name.trim() || name === user.name) { setEditing(false); return; }
    setSaving(true);
    setError('');
    try {
      // For now just update locally — a PATCH /api/auth/me endpoint can be added later
      updateUser({ ...user, name: name.trim() });
      setSuccess('Name updated!');
      setEditing(false);
      setTimeout(() => setSuccess(''), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <AppLayout>
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Profile</h1>
            <p className="page-subtitle">Your account information</p>
          </div>
        </div>

        <div className="profile-layout">
          {/* ── Avatar card ── */}
          <div className="profile-avatar-card glass">
            <div className="profile-avatar">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} />
              ) : (
                <span>{initials}</span>
              )}
            </div>
            <div className="profile-avatar-card__name">{user?.name}</div>
            <div className="profile-avatar-card__role">
              <Shield size={14} />
              {user?.role}
            </div>
            <div className="profile-avatar-card__provider">
              {user?.provider === 'google' ? (
                <span className="provider-badge provider-badge--google">
                  <svg width="14" height="14" viewBox="0 0 18 18" fill="none">
                    <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
                    <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
                    <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                    <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
                  </svg>
                  Google Account
                </span>
              ) : (
                <span className="provider-badge">Email Account</span>
              )}
            </div>
          </div>

          {/* ── Info panel ── */}
          <div className="profile-info">
            {success && <div className="success-banner">{success}</div>}
            {error   && <div className="auth-error">{error}</div>}

            <div className="profile-card glass">
              <h2 className="profile-card__title">Account Details</h2>

              <div className="profile-field">
                <div className="profile-field__label"><User size={15} /> Full Name</div>
                {editing ? (
                  <div className="profile-field__edit">
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="input-field"
                      autoFocus
                      maxLength={50}
                    />
                    <button onClick={handleSave} disabled={saving} className="icon-btn icon-btn--success" title="Save">
                      <Check size={16} />
                    </button>
                    <button onClick={() => { setEditing(false); setName(user.name); }} className="icon-btn icon-btn--danger" title="Cancel">
                      <X size={16} />
                    </button>
                  </div>
                ) : (
                  <div className="profile-field__value">
                    {user?.name}
                    <button onClick={() => setEditing(true)} className="icon-btn" title="Edit name">
                      <Edit2 size={14} />
                    </button>
                  </div>
                )}
              </div>

              <div className="profile-field">
                <div className="profile-field__label"><Mail size={15} /> Email</div>
                <div className="profile-field__value">{user?.email}</div>
              </div>

              <div className="profile-field">
                <div className="profile-field__label"><Shield size={15} /> Role</div>
                <div className="profile-field__value profile-field__value--capitalize">{user?.role}</div>
              </div>

              <div className="profile-field">
                <div className="profile-field__label"><Calendar size={15} /> Member Since</div>
                <div className="profile-field__value">{memberSince}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
