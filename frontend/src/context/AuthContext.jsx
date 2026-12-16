import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

function clearStoredSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('authToken');
  localStorage.removeItem('userData');
  sessionStorage.removeItem('authToken');
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('userData')) || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    localStorage.removeItem('token');
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');

    authService.verifyToken()
      .then(({ data }) => {
        if (!active) return;
        const verifiedUser = data.user;
        setUser(verifiedUser);
        localStorage.setItem('userData', JSON.stringify(verifiedUser));
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearStoredSession();
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const saveSession = useCallback((data) => {
    const { user: nextUser } = data;
    setUser(nextUser);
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
      await authService.logout();
    } catch (error) {
      console.error('No se pudo revocar la sesión en el servidor:', error);
    } finally {
      clearStoredSession();
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    logout,
    register,
    isAuthenticated: Boolean(user)
  }), [user, loading, login, logout, register]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
