import { createContext, useContext, useEffect, useState } from "react";
import { getStoredAuth, clearAuthStorage } from "../api/apiRequests";
import { setAuthToken } from "../api/axios";
import { logoutRequest } from "../api/apiRequests";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  useEffect(() => {
    const storedAuth = getStoredAuth();

    if (storedAuth?.token && storedAuth?.user) {
      setAuthToken(storedAuth.token);
      setAuthState({
        isAuthenticated: true,
        user: storedAuth.user,
        loading: false,
      });
    } else {
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
    }
  }, []);

  const login = ({ user, token, refreshToken }) => {
    localStorage.setItem("auth", JSON.stringify({ user, token, refreshToken }));

    setAuthToken(token);

    setAuthState({
      isAuthenticated: true,
      user,
      loading: false,
    });
  };

  const logout = async () => {
    try {
      await logoutRequest();
    } finally {
      clearAuthStorage();
      setAuthToken(null);

      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
    }
  };

  return (
    <AuthContext.Provider value={{ authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
