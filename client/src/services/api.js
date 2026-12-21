const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5001';

const getToken = () => localStorage.getItem('token');

const req = async (path, options = {}) => {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res  = await fetch(`${BASE_URL}${path}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok || data.success === false) {
    if (res.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined' && !['/login', '/register', '/'].includes(window.location.pathname)) {
        window.location.href = '/login?error=session_expired';
      }
    }
    throw new Error(data.message || `Request failed: ${res.status}`);
  }

  return data;
};

// ── Auth API ─────────────────────────────────────────
export const authAPI = {
  login:    (email, password) => req('/api/auth/login',    { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password, role) =>
                                req('/api/auth/register',  { method: 'POST', body: JSON.stringify({ name, email, password, role }) }),
  me:       ()                => req('/api/auth/me'),
  /** Returns the full URL to kick off the Google OAuth redirect */
  googleAuthUrl: (role = 'candidate') => `${BASE_URL}/api/auth/google?role=${role}`,
};

// ── Rooms API ─────────────────────────────────────────
export const roomsAPI = {
  create:     (payload) => req('/api/rooms/create', { method: 'POST', body: JSON.stringify(payload) }),
  join:       (roomCode) => req('/api/rooms/join',  { method: 'POST', body: JSON.stringify({ roomCode }) }),
  leave:      (roomCode) => req('/api/rooms/leave', { method: 'POST', body: JSON.stringify({ roomCode }) }),
  get:        (roomCode) => req(`/api/rooms/${roomCode}`),
  start:      (roomCode) => req('/api/rooms/start', { method: 'POST', body: JSON.stringify({ roomCode }) }),
  end:        (roomCode) => req('/api/rooms/end',   { method: 'POST', body: JSON.stringify({ roomCode }) }),
  evaluate:   (payload)  => req('/api/rooms/evaluate', { method: 'POST', body: JSON.stringify(payload) }),
  mySessions: ()         => req('/api/rooms/my-sessions'),
  invitePreview: (token) => req(`/api/rooms/invite/${token}/preview`),
  joinByInvite:  (payload) => req('/api/rooms/join-by-invite', { method: 'POST', body: JSON.stringify(payload) }),
  regeneratePasscode: (roomCode) => req(`/api/rooms/${roomCode}/regenerate-passcode`, { method: 'POST' }),
};

// ── Problems API ───────────────────────────────────────
export const problemsAPI = {
  list: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return req(`/api/problems?${query}`);
  },
  get: (id) => req(`/api/problems/${id}`),
};

// ── AI API ───────────────────────────────────────────
export const aiAPI = {
  getSuggestion: (roomCode, candidateCode) => 
    req('/api/ai/interviewer-suggestion', { method: 'POST', body: JSON.stringify({ roomCode, candidateCode }) }),
  getReport: (sessionId, regenerate = false) => 
    req(`/api/ai/sessions/${sessionId}/report`, { method: 'POST', body: JSON.stringify({ regenerate }) }),
};
