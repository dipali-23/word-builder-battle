import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { socket } from '../socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('wbb_token') || null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Sync token and load user details on startup
  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setIsAuthenticated(false);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        // Authenticate socket with current token
        socket.auth = { token };
        if (!socket.connected) {
          socket.connect();
        }

        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          setIsAuthenticated(true);
        } else {
          logout();
        }
      } catch (err) {
        console.error('[Auth startup error]', err);
        logout();
      } finally {
        setLoading(false);
      }
    }

    loadUser();

    // Listen for expired token events from API service interceptor
    const handleAuthExpired = () => {
      logout();
    };
    window.addEventListener('auth-expired', handleAuthExpired);
    return () => window.removeEventListener('auth-expired', handleAuthExpired);
  }, [token]);

  const register = async (username, email, password, avatar) => {
    try {
      const res = await api.post('/auth/register', { username, email, password, avatar });
      if (res.data.success) {
        const { token: userToken, user: userData } = res.data;
        localStorage.setItem('wbb_token', userToken);
        
        // Update local state
        setToken(userToken);
        setUser(userData);
        setIsAuthenticated(true);

        // Reconnect socket with the new token
        socket.auth = { token: userToken };
        socket.disconnect().connect();
        
        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Registration failed. Please try again.' 
      };
    }
  };

  const login = async (identifier, password) => {
    try {
      const res = await api.post('/auth/login', { identifier, password });
      if (res.data.success) {
        const { token: userToken, user: userData } = res.data;
        localStorage.setItem('wbb_token', userToken);
        
        // Update local state
        setToken(userToken);
        setUser(userData);
        setIsAuthenticated(true);

        // Reconnect socket with the new token
        socket.auth = { token: userToken };
        socket.disconnect().connect();

        return { success: true };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.error || 'Login failed. Please check credentials.' 
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('wbb_token');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    
    // Disconnect and clear token from socket connection
    socket.auth = {};
    socket.disconnect().connect();
  };

  const refreshUserData = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data.success) {
        setUser(res.data.user);
      }
    } catch (err) {
      console.error('[Refresh user stats error]', err);
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      token, 
      isAuthenticated, 
      loading, 
      register, 
      login, 
      logout,
      refreshUserData 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
