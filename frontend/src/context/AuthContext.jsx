import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import axiosClient, { setUnauthorizedHandler } from '../api/axiosClient';

const AuthContext = createContext(null);

const ROLE_DASHBOARD_MAP = {
  ADMIN: '/admin',
  USER: '/user',
  STORE_OWNER: '/owner',
};

export function getDashboardPathByRole(role) {
  return ROLE_DASHBOARD_MAP[role] || '/login';
}

function readStoredSession() {
  try {
    const token = localStorage.getItem('token');
    const rawUser = localStorage.getItem('user');
    if (!token || !rawUser) {
      return { token: null, user: null };
    }

    const parsedUser = JSON.parse(rawUser);
    if (!parsedUser || !parsedUser.role) {
      return { token: null, user: null };
    }

    return { token, user: parsedUser };
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return { token: null, user: null };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => readStoredSession());

  const saveSession = useCallback((token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setSession({ token, user });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setSession({ token: null, user: null });
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const login = useCallback(
    async ({ email, password }) => {
      const response = await axiosClient.post('/auth/login', { email, password });
      const { token, user } = response.data;
      saveSession(token, user);
      return response.data;
    },
    [saveSession]
  );

  const register = useCallback(
    async ({ name, email, address, password }) => {
      const response = await axiosClient.post('/auth/register', {
        name,
        email,
        address,
        password,
      });
      const { token, user } = response.data;
      saveSession(token, user);
      return response.data;
    },
    [saveSession]
  );

  const value = {
    user: session.user,
    token: session.token,
    role: session.user?.role || null,
    isAuthenticated: Boolean(session.token && session.user),
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
