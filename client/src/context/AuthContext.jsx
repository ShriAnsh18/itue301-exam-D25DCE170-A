import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'medislot-auth';

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export function AuthProvider({ children }) {
  const saved = loadSaved();
  const [user, setUser] = useState(saved.user || null);
  const [token, setToken] = useState(saved.token || null);
  const [role, setRole] = useState(saved.role || null);

  // Called after a successful POST /api/v1/auth/login
  function login(userData, jwt) {
    setUser(userData);
    setToken(jwt);
    setRole(userData.role);
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user: userData, token: jwt, role: userData.role })
    );
  }

  function logout() {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
