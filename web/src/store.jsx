import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getToken, setToken } from './api';

const AppCtx = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [config, setConfig] = useState({ family: {}, settings: {} });
  const [loading, setLoading] = useState(true);

  const loadConfig = useCallback(async () => {
    try {
      const c = await api.get('/api/config');
      setConfig(c);
    } catch (e) { /* ignore */ }
  }, []);

  const loadMe = useCallback(async () => {
    if (!getToken()) return;
    try {
      const r = await api.get('/api/auth/me');
      setUser(r.user);
    } catch (e) {
      setToken(null);
    }
  }, []);

  useEffect(() => {
    Promise.all([loadConfig(), loadMe()]).finally(() => setLoading(false));
  }, [loadConfig, loadMe]);

  const login = useCallback(async (username, password) => {
    const r = await api.post('/api/auth/login', { username, password });
    setToken(r.token);
    setUser(r.user);
    return r.user;
  }, []);

  const register = useCallback(async (payload) => {
    const r = await api.post('/api/auth/register', payload);
    setToken(r.token);
    setUser(r.user);
    return r.user;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const refreshConfig = useCallback(async () => {
    await loadConfig();
  }, [loadConfig]);

  return (
    <AppCtx.Provider value={{ user, config, loading, login, register, logout, refreshConfig }}>
      {children}
    </AppCtx.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

// 角色判断
export function roleRank(code) {
  return { guest: 0, family_member: 1, editor: 2, family_admin: 3, super_admin: 4 }[code] || 0;
}
export function can(user, min) {
  return user && roleRank(user.role_code) >= min;
}
