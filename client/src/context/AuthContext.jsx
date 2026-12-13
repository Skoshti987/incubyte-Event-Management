import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('eventflow_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eventflow_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('eventflow_token')));

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('eventflow_token', nextToken);
    localStorage.setItem('eventflow_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('eventflow_token');
    localStorage.removeItem('eventflow_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;
    async function hydrateUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/auth/me');
        if (active && res.data?.data?.user) {
          setUser(res.data.data.user);
          localStorage.setItem('eventflow_user', JSON.stringify(res.data.data.user));
        }
      } catch {
        if (active) logout();
      } finally {
        if (active) setLoading(false);
      }
    }
    hydrateUser();
    return () => {
      active = false;
    };
  }, [token, logout]);

  const login = async (credentials) => {
    const res = await api.post('/auth/login', credentials);
    const { token: t, user: u } = res.data.data;
    persistSession(t, u);
    return u;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token: t, user: u } = res.data.data;
    persistSession(t, u);
    return u;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
