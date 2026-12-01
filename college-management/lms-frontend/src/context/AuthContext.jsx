import { createContext, useState, useEffect, useCallback } from 'react';
import { getCurrentUser } from '../api/authApi';
import { demoUsers } from '../data/mockData';

const AuthContext = createContext(null);

const STORAGE_TOKEN_KEY = 'lms_token';
const STORAGE_USER_KEY = 'lms_user';
const DEMO_TOKEN = 'demo-token';

function normalizeRole(rawRole) {
  const value = String(rawRole || 'faculty').trim().toLowerCase();
  if (value === 'admin' || value === 'admine') return 'admin';
  if (value === 'student') return 'student';
  return 'faculty';
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_USER_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => localStorage.getItem(STORAGE_TOKEN_KEY));
  const [loading, setLoading] = useState(() => {
    const savedToken = localStorage.getItem(STORAGE_TOKEN_KEY);
    return Boolean(savedToken && savedToken !== DEMO_TOKEN);
  });

  const login = useCallback((userData, userToken) => {
    const normalized = {
      ...userData,
      role: normalizeRole(userData?.role),
    };
    localStorage.setItem(STORAGE_TOKEN_KEY, userToken);
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(normalized));
    setToken(userToken);
    setUser(normalized);
  }, []);

  const loginDemo = useCallback(
    (selectedRole) => {
      const demoUser = demoUsers[selectedRole] || demoUsers.faculty;
      login(demoUser, DEMO_TOKEN);
    },
    [login]
  );

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_TOKEN_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    const normalized = {
      ...updatedUser,
      role: normalizeRole(updatedUser?.role),
    };
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(normalized));
    setUser(normalized);
  }, []);

  useEffect(() => {
    if (!token || token === DEMO_TOKEN) return;

    let cancelled = false;
    getCurrentUser()
      .then((data) => {
        const currentUser = data?.faculty || data?.student;
        if (!cancelled && currentUser) {
          updateUser(currentUser);
        }
      })
      .catch((err) => {
        if (!cancelled && err.response?.status === 401) {
          logout();
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token, logout, updateUser]);

  const role = normalizeRole(user?.role);
  const isDemo = token === DEMO_TOKEN;

  return (
    <AuthContext.Provider
      value={{ user, token, role, isDemo, loading, login, loginDemo, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
