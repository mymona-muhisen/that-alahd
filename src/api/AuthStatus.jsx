import { createContext, useContext, useEffect, useState } from "react";
import { getStoredAuth, clearAuthStorage } from "../api/apiRequests";
import { setAuthToken } from "../api/axios";
import { logoutRequest } from "../api/apiRequests";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    user: null,
    token: null,
    refresh: null,
    loading: true
  });

  useEffect(() => {
    initAuth();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!auth.token) return;
    startAutoRefresh();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auth.token]);


  const initAuth = async () => {
    const stored = getStoredAuth();
    
    if (!stored?.token) {
      setAuth({ user: null, token: null, refresh: null, loading: false });
      return;
    }

    if (isTokenExpired(stored.token)) {
      try {
        await refreshToken(stored.refresh);
      } catch {
        clearAll();
      }
    } else {
      setAuthToken(stored.token);
      setAuth({ 
        user: stored.user, 
        token: stored.token, 
        refresh: stored.refresh, 
        loading: false 
      });
    }
  };

  const refreshToken = async (refreshToken) => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/users/token/refresh/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: refreshToken })
        }
      );

      if (!response.ok) throw new Error('فشل التجديد');
      
      const { access } = await response.json();
      
      const updated = { ...getStoredAuth(), token: access };
      localStorage.setItem('auth', JSON.stringify(updated));
      setAuthToken(access);
      
      setAuth(prev => ({ ...prev, token: access }));
      return access;
      
    } catch (error) {
      clearAll();
      throw error;
    }
  };
  const syncUserProfile = async () => {
  try {
    const res = await fetch(
      `${import.meta.env.VITE_API_BASE_URL}/users/profile/`,
      {
        headers: {
          Authorization: `Bearer ${getStoredAuth()?.token}`,
        },
      }
    );

    if (!res.ok) throw new Error();

    const user = await res.json();

    const updated = {
      ...getStoredAuth(),
      user,
    };

    localStorage.setItem("auth", JSON.stringify(updated));

    setAuth(prev => ({
      ...prev,
      user,
      loading: false,
    }));
  } catch {
    clearAll();
  }
};


  const startAutoRefresh = () => {
    const interval = setInterval(async () => {
      try {
        await refreshToken(auth.refresh);
      } catch {
        clearAll();
      }
    }, 55 * 60 * 1000); 
    
    return () => clearInterval(interval);
  };

  const isTokenExpired = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return Date.now() >= payload.exp * 1000;
    } catch {
      return true;
    }
  };

  const login = ({ user, token, refresh }) => {
    localStorage.setItem("auth", JSON.stringify({ user, token, refresh }));
    setAuthToken(token);
    setAuth({ user, token, refresh, loading: false });
  };

  const logout = async () => {
    try {
      if (auth.refresh) await logoutRequest(auth.refresh);
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      clearAll();
    }
  };

  const clearAll = () => {
    clearAuthStorage();
    setAuthToken(null);
    setAuth({ user: null, token: null, refresh: null, loading: false });
  };


  const value = {
    user: auth.user,
    token: auth.token,
    loading: auth.loading,
    isAuthenticated: !!auth.token,
    login,
    logout,
    refreshToken: () => refreshToken(auth.refresh)
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("يجب استخدام useAuth داخل AuthProvider");
  return context;
};