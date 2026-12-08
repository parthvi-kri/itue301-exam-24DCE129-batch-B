import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);
const empty = { user: null, token: null, role: null };

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(empty);

  const login = (user, token) => setAuth({ user, token, role: user.role });
  const logout = () => setAuth(empty);

  return <AuthContext.Provider value={{ ...auth, login, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
