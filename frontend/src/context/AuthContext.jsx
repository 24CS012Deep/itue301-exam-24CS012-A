import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [member, setMember] = useState(() => {
    const saved = localStorage.getItem('fitzone_member');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => {
    return localStorage.getItem('fitzone_token') || null;
  });
  const [role, setRole] = useState(() => {
    const saved = localStorage.getItem('fitzone_member');
    return saved ? JSON.parse(saved).role : null;
  });
  const [loading, setLoading] = useState(false);

  // Keep local storage in sync
  useEffect(() => {
    if (token && member) {
      localStorage.setItem('fitzone_token', token);
      localStorage.setItem('fitzone_member', JSON.stringify(member));
      setRole(member.role);
    } else {
      localStorage.removeItem('fitzone_token');
      localStorage.removeItem('fitzone_member');
      setRole(null);
    }
  }, [token, member]);

  /**
   * Log in user with credentials
   */
  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await api.login(email, password);
      setToken(data.token);
      setMember(data.member);
      setRole(data.member.role);
      return data;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Log out user and purge stored tokens
   */
  const logout = () => {
    setToken(null);
    setMember(null);
    setRole(null);
    localStorage.removeItem('fitzone_token');
    localStorage.removeItem('fitzone_member');
  };

  const isAuthenticated = Boolean(token && member);

  const value = {
    member,
    token,
    role,
    login,
    logout,
    isAuthenticated,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
