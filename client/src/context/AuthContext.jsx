import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/auth.api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('trackhire_token');
    if (!token) {
      setLoading(false);
      return;
    }

    authApi
      .me()
      .then((u) => setUser(u))
      .catch(() => {
        localStorage.removeItem('trackhire_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (credentials) => {
    const { user: loggedInUser, token } = await authApi.login(credentials);
    localStorage.setItem('trackhire_token', token);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const { user: createdUser, token } = await authApi.register(payload);
    localStorage.setItem('trackhire_token', token);
    setUser(createdUser);
    return createdUser;
  };

  const logout = () => {
    localStorage.removeItem('trackhire_token');
    setUser(null);
  };

  const updateProfile = async (payload) => {
    const updated = await authApi.updateMe(payload);
    setUser(updated);
    return updated;
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
