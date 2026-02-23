// frontend/src/context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    // Verificar si hay un token guardado
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      // Aquí podrías validar el token con tu backend
      setToken(storedToken);
      // Cargar datos del usuario
      loadUser();
    }
    setLoading(false);
  }, []);

  const loadUser = async () => {
    try {
      // Implementa la lógica para cargar el usuario desde tu API
      // const response = await fetch('/api/auth/me', {
      //   headers: { Authorization: `Bearer ${token}` }
      // });
      // const userData = await response.json();
      // setUser(userData);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const login = async (email, password) => {
    try {
      // Implementa la lógica de login
      // const response = await fetch('/api/auth/login', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ email, password })
      // });
      // const data = await response.json();
      // setToken(data.token);
      // localStorage.setItem('token', data.token);
      // setUser(data.user);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
  };

  const register = async (userData) => {
    try {
      // Implementa la lógica de registro
      // const response = await fetch('/api/auth/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(userData)
      // });
      // const data = await response.json();
      // setToken(data.token);
      // localStorage.setItem('token', data.token);
      // setUser(data.user);
      return true;
    } catch (error) {
      console.error('Register error:', error);
      return false;
    }
  };

  const value = {
    user,
    token,
    loading,
    login,
    logout,
    register,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;