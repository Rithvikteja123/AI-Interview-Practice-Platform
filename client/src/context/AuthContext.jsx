import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(null);
  const [loading, setLoading] = useState(true); // true while hydrating from localStorage

  // ── Hydrate from localStorage and verify with backend ──
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        const savedToken = localStorage.getItem('token');
        const savedUser  = localStorage.getItem('user');
        if (savedToken && savedUser) {
          try {
            const BACKEND = import.meta.env?.VITE_BACKEND_URL || 'http://localhost:5001';
            const res = await fetch(`${BACKEND}/api/auth/me`, {
              headers: { Authorization: `Bearer ${savedToken}` },
            });
            const data = await res.json();
            if (res.ok && data.success) {
              setToken(savedToken);
              setUser(data.user);
            } else {
              // Stale or invalid token
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              setToken(null);
              setUser(null);
            }
          } catch {
            // Server offline or network error — keep the token in state
            // (so requests can retry) but do NOT restore a potentially stale
            // user object from localStorage. Role-gated UI will show a
            // loading/unauthenticated state until the server is reachable again.
            setToken(savedToken);
            setUser(null);
          }
        }
      } catch (_) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    verifyAuth();
  }, []);

  const login = useCallback((tokenValue, userObj) => {
    localStorage.setItem('token', tokenValue);
    localStorage.setItem('user',  JSON.stringify(userObj));
    setToken(tokenValue);
    setUser(userObj);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};
