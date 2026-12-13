import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

function clearStoredSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('userData')) || null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => (
    localStorage.getItem('authToken') || localStorage.getItem('token')
  ));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const storedToken = localStorage.getItem('authToken') || localStorage.getItem('token');
    if (!storedToken) {
      setLoading(false);
      return () => { active = false; };
    }

    authService.verifyToken(storedToken)
      .then(({ data }) => {
        if (!active) return;
        const verifiedUser = data.user;
        setToken(storedToken);
        setUser(verifiedUser);
        localStorage.setItem('authToken', storedToken);
        localStorage.setItem('token', storedToken);
        localStorage.setItem('userData', JSON.stringify(verifiedUser));
      })
      .catch(() => {
        if (!active) return;
        clearStoredSession();
        setToken(null);
        setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const saveSession = useCallback((data) => {
    const { token: nextToken, user: nextUser } = data;
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('authToken', nextToken);
    localStorage.setItem('token', nextToken);
    localStorage.setItem('userData', JSON.stringify(nextUser));
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const { data } = await authService.login(credentials.email, credentials.password);
      saveSession(data);
      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.userMessage || error.response?.data?.error || 'No se pudo iniciar sesión'
      };
    }
  }, [saveSession]);

  const register = useCallback(async (userData) => {
    try {
      const { data } = await authService.register(userData);
      saveSession(data);
      return { success: true, user: data.user };
    } catch (error) {
      return {
        success: false,
        message: error.userMessage || error.response?.data?.error || 'No se pudo crear la cuenta'
      };
    }
  }, [saveSession]);

  const logout = useCallback(async () => {
    try {
      if (token) await authService.logout();
    } catch (error) {
      console.error('No se pudo revocar la sesión en el servidor:', error);
    } finally {
      clearStoredSession();
      setToken(null);
      setUser(null);
    }
  }, [token]);

  const value = useMemo(() => ({
    user,
    token,
    loading,
    login,
    logout,
    register,
    isAuthenticated: Boolean(token && user)
  }), [user, token, loading, login, logout, register]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
