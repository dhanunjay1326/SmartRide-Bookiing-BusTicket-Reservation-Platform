import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { setAuthToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((session) => {
    if (!session) return;
    if (session.accessToken) setAuthToken(session.accessToken);
    if (session.user) setUser(session.user);
  }, []);

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then((result) => { if (active) setUser(result.data.user); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('sr:unauthorized', onUnauthorized);
    return () => window.removeEventListener('sr:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await api.post('/auth/login', credentials);
    applySession(result.data);
    return result.data;
  }, [applySession]);

  const register = useCallback(async (payload) => {
    const result = await api.post('/auth/register', payload);
    applySession(result.data);
    return result.data;
  }, [applySession]);

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout'); } catch { /* ignore */ }
    setAuthToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((patch) => setUser((current) => ({ ...current, ...patch })), []);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    role: user?.role || null,
    login,
    register,
    logout,
    updateUser,
  }), [user, loading, login, register, logout, updateUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
