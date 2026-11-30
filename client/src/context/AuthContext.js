/**
 * AuthContext.js — Global authentication and user identity state for MiniChat.
 *
 * Provides: { user, isLoading, login, register, logout, updateProfile }
 * Wrap <App /> with <AuthProvider> to make auth available everywhere.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  loginUser,
  registerUser,
  logoutUser,
  updateUserProfile,
  getStoredSession,
} from '../utils/authStorage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // null = logged out
  const [isLoading, setIsLoading] = useState(true); // true while restoring session

  // Restore persisted session on mount
  useEffect(() => {
    (async () => {
      const session = await getStoredSession();
      setUser(session); // null if no session
      setIsLoading(false);
    })();
  }, []);

  const login = async ({ username, email, password }) => {
    const identifier = username || email;
    const result = await loginUser({ username: identifier, password });
    if (result.success) setUser(result.user);
    return result;
  };

  const register = async ({ fullName, username, email, password }) => {
    const result = await registerUser({ fullName, username, email, password });
    if (result.success) setUser(result.user);
    return result;
  };

  const updateProfile = async ({ fullName, username, email }) => {
    if (!user) return { success: false, error: 'No active user session' };
    const result = await updateUserProfile({
      id: user.id,
      fullName,
      username: username || user.username,
      email,
    });
    if (result.success) {
      setUser(result.user);
    }
    return result;
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout, updateProfile }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/** Convenience hook — use inside any component. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
