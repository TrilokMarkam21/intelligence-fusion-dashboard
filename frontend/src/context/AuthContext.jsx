import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getStoredToken, setAuthToken } from '../api/client.js';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(getStoredToken());
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getStoredToken()));
  const [error, setError] = useState('');

  const clearSession = useCallback(() => {
    setAuthToken('');
    setToken('');
    setUser(null);
  }, []);

  const saveSession = useCallback((payload) => {
    setAuthToken(payload.token);
    setToken(payload.token);
    setUser(payload.user);
    setError('');
  }, []);

  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      setError('Your session expired. Sign in again to continue.');
    };

    window.addEventListener('fusiondash:auth-expired', handleExpired);
    return () => window.removeEventListener('fusiondash:auth-expired', handleExpired);
  }, [clearSession]);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    const verify = async () => {
      setLoading(true);
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      } catch (_error) {
        clearSession();
      } finally {
        setLoading(false);
      }
    };

    verify();
  }, [token, clearSession]);

  const login = useCallback(
    async (credentials) => {
      setError('');
      const response = await api.post('/auth/login', credentials);
      saveSession(response.data);
    },
    [saveSession]
  );

  const register = useCallback(
    async (credentials) => {
      setError('');
      const response = await api.post('/auth/register', credentials);
      saveSession(response.data);
    },
    [saveSession]
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      error,
      setError,
      login,
      register,
      logout,
      isAuthenticated: Boolean(user && token)
    }),
    [user, token, loading, error, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

