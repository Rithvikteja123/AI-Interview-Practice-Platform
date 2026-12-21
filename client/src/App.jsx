import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SocketProvider }    from './context/SocketContext';
import { InterviewProvider } from './contexts/InterviewContext';
import { MediaProvider }     from './contexts/MediaContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Landing        from './pages/Landing';
import Login          from './pages/Login';
import Register       from './pages/Register';
import AuthCallback   from './pages/AuthCallback';
import Dashboard      from './pages/Dashboard';
import CreateMeeting  from './pages/CreateMeeting';
import JoinMeeting    from './pages/JoinMeeting';
import JoinByInvite   from './pages/JoinByInvite';
import SessionHistory from './pages/SessionHistory';
import Profile        from './pages/Profile';
import Settings       from './pages/Settings';
import InterviewRoom  from './pages/InterviewRoom';
import AppLayout      from './components/layout/AppLayout';

// ── Protected Route guard ──────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user)   return <Navigate to="/login" replace />;
  return children;
};

// ── Public Route (redirect to dashboard if already logged in) ──
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (user)    return <Navigate to="/dashboard" replace />;
  return children;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/"             element={<Landing />} />
      <Route path="/login"        element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register"     element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/auth/callback"   element={<AuthCallback />} />

      {/* Protected — Dashboard + product pages */}
      <Route path="/dashboard"  element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/create"     element={<ProtectedRoute><CreateMeeting /></ProtectedRoute>} />
      <Route path="/join"       element={<ProtectedRoute><JoinMeeting /></ProtectedRoute>} />
      <Route path="/join/:inviteToken" element={<ProtectedRoute><JoinByInvite /></ProtectedRoute>} />
      <Route path="/sessions"   element={<ProtectedRoute><SessionHistory /></ProtectedRoute>} />
      <Route path="/profile"    element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/settings"   element={<ProtectedRoute><Settings /></ProtectedRoute>} />

      {/* Interview room — uses its own media/socket providers (no AppLayout) */}
      <Route path="/room/:roomCode" element={
        <ProtectedRoute>
          <MediaProvider>
            <InterviewRoom />
          </MediaProvider>
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <InterviewProvider>
            <AppRoutes />
          </InterviewProvider>
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
