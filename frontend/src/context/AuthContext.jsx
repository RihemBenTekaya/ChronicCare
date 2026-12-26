import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { setUnauthorizedHandler } from '../services/api';

export const AuthContext = createContext(null);

// Global state of the session: who is logged in. Everything else (pages, navbar, guards) reads it with useAuth().
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we check a saved token at startup, so protected pages don't redirect to /login too early
  const [loading, setLoading] = useState(() => typeof localStorage !== 'undefined' && Boolean(localStorage.getItem('token')));

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  // The axios interceptor calls logout() when the API answers 401
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // Session persistence: on first load, restore the user from the saved token
  useEffect(() => {
    if (!localStorage.getItem('token')) {
      setLoading(false);
      return;
    }
    authService
      .me()
      .then(({ data }) => setUser(data.user))
      .catch(() => {}) // a 401 is already handled by the interceptor (logout)
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user: u }) => {
    localStorage.setItem('token', token);
    setUser(u);
    return u;
  };

  const login = async (email, password) => saveSession((await authService.login(email, password)).data);
  const register = async (payload) => saveSession((await authService.register(payload)).data);

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
