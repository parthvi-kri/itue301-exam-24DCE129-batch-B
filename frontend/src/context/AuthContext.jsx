import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const empty = { user: null, token: null, role: null };

export function AuthProvider({ children }) {
  // sessionStorage keeps the user logged in after a page refresh
  const [auth, setAuth] = useState(() => JSON.parse(sessionStorage.getItem('auth')) || empty);

  const login = (user, token) => {
    const next = { user, token, role: user.role };
    sessionStorage.setItem('auth', JSON.stringify(next));
    setAuth(next);
  };
  const logout = () => {
    sessionStorage.removeItem('auth');
    setAuth(empty);
  };

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
