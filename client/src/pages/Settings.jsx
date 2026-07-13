import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sun, Bell, Mic, Camera, Trash2, AlertTriangle } from 'lucide-react';
import AppLayout   from '../components/layout/AppLayout';
import { useAuth } from '../context/AuthContext';

const Toggle = ({ id, checked, onChange, label, description }) => (
  <div className="settings-row">
    <div>
      <div className="settings-row__label">{label}</div>
      {description && <div className="settings-row__desc">{description}</div>}
    </div>
    <label className="toggle" htmlFor={id}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={e => onChange(e.target.checked)}
      />
      <span className="toggle__track">
        <span className="toggle__thumb" />
      </span>
    </label>
  </div>
);

export default function Settings() {
  const { logout } = useAuth();
  const navigate   = useNavigate();

  const [darkMode,       setDarkMode]       = useState(true);
  const [notifications,  setNotifications]  = useState(true);
  const [micDefault,     setMicDefault]     = useState(true);
  const [cameraDefault,  setCameraDefault]  = useState(true);
  const [deleteModal,    setDeleteModal]    = useState(false);
  const [deleteInput,    setDeleteInput]    = useState('');

  const handleDeleteAccount = () => {
    if (deleteInput !== 'DELETE') return;
    logout();
    navigate('/');
  };

  return (
    <AppLayout>
      <div className="page-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">Settings</h1>
            <p className="page-subtitle">Manage your preferences</p>
          </div>
        </div>

        <div className="settings-layout">
          {/* ── Appearance ── */}
          <div className="settings-section glass">
            <div className="settings-section__header">
              {darkMode ? <Moon size={18} color="#6366f1" /> : <Sun size={18} color="#f59e0b" />}
              <h2>Appearance</h2>
            </div>
            <Toggle
              id="setting-dark-mode"
              label="Dark Mode"
              description="Use dark theme across all pages"
              checked={darkMode}
              onChange={setDarkMode}
            />
          </div>

          {/* ── Notifications ── */}
          <div className="settings-section glass">
            <div className="settings-section__header">
              <Bell size={18} color="#14b8a6" />
              <h2>Notifications</h2>
            </div>
            <Toggle
              id="setting-notifications"
              label="Browser Notifications"
              description="Get notified when a participant joins your room"
              checked={notifications}
              onChange={setNotifications}
            />
          </div>

          {/* ── Media defaults ── */}
          <div className="settings-section glass">
            <div className="settings-section__header">
              <Mic size={18} color="#d946ef" />
              <h2>Media Defaults</h2>
            </div>
            <Toggle
              id="setting-mic"
              label="Microphone"
              description="Start interview rooms with mic enabled"
              checked={micDefault}
              onChange={setMicDefault}
            />
            <Toggle
              id="setting-camera"
              label="Camera"
              description="Start interview rooms with camera enabled"
              checked={cameraDefault}
              onChange={setCameraDefault}
            />
          </div>

          {/* ── Danger Zone ── */}
          <div className="settings-section settings-section--danger glass">
            <div className="settings-section__header">
              <Trash2 size={18} color="#ef4444" />
              <h2 style={{ color: '#ef4444' }}>Danger Zone</h2>
            </div>
            <div className="settings-row">
              <div>
                <div className="settings-row__label" style={{ color: '#ef4444' }}>Delete Account</div>
                <div className="settings-row__desc">Permanently delete your account and all data. This cannot be undone.</div>
              </div>
              <button
                id="btn-delete-account"
                onClick={() => setDeleteModal(true)}
                className="danger-btn"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Delete Confirm Modal ── */}
      {deleteModal && (
        <div className="modal-overlay" onClick={() => setDeleteModal(false)}>
          <div className="modal glass" onClick={e => e.stopPropagation()}>
            <div className="modal__icon">
              <AlertTriangle size={32} color="#ef4444" />
            </div>
            <h2 className="modal__title">Delete Account?</h2>
            <p className="modal__body">
              This will permanently delete your account and all session history.
              Type <strong>DELETE</strong> to confirm.
            </p>
            <input
              type="text"
              placeholder="Type DELETE to confirm"
              className="input-field"
              value={deleteInput}
              onChange={e => setDeleteInput(e.target.value)}
              style={{ marginBottom: '1rem' }}
            />
            <div className="modal__actions">
              <button onClick={() => setDeleteModal(false)} className="secondary-btn">Cancel</button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteInput !== 'DELETE'}
                className="danger-btn"
                style={{ opacity: deleteInput !== 'DELETE' ? 0.5 : 1 }}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
