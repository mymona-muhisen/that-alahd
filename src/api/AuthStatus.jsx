import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { getStoredAuth, clearAuthStorage } from "../api/apiRequests";
import { setAuthToken } from "../api/axios";
import { logoutRequest } from "../api/apiRequests";

// eslint-disable-next-line react-refresh/only-export-components
export const AuthStatus = createContext(null);

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    isAuthenticated: false,
    user: null,
    loading: true,
  });

  const refreshAccessToken = useCallback(async () => {
    try {
      const auth = getStoredAuth();
      if (!auth?.refresh) {
        throw new Error('لا يوجد refresh token');
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/users/token/refresh/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh: auth.refresh })
        }
      );

      if (!response.ok) {
        throw new Error('فشل في refresh token');
      }

      const data = await response.json();
      const newAccessToken = data.access;

      const updatedAuth = { ...auth, token: newAccessToken };
      localStorage.setItem('auth', JSON.stringify(updatedAuth));
      setAuthToken(newAccessToken);

      return newAccessToken;
    } catch (error) {
      console.error('Refresh token failed:', error);
      logout();
      throw error;
    }
  }, []);

  useEffect(() => {
    if (!authState.isAuthenticated) return;

    const refreshInterval = setInterval(async () => {
      try {
        await refreshAccessToken();
      // eslint-disable-next-line no-unused-vars
      } catch (error) {
        console.log('Auto-refresh failed, logging out');
      }
    }, 55 * 60 * 1000); 

    return () => clearInterval(refreshInterval);
  }, [authState.isAuthenticated, refreshAccessToken]);

  useEffect(() => {
    const storedAuth = getStoredAuth();

    if (storedAuth?.token && storedAuth?.user) {
      const isTokenExpired = () => {
        try {
          const payload = JSON.parse(atob(storedAuth.token.split('.')[1]));
          const expirationTime = payload.exp * 1000; // تحويل إلى ميلي ثانية
          return Date.now() >= expirationTime;
        } catch {
          return true;
        }
      };

      if (isTokenExpired()) {
        refreshAccessToken()
          .then(newToken => {
            setAuthToken(newToken);
            setAuthState({
              isAuthenticated: true,
              user: storedAuth.user,
              loading: false,
            });
          })
          .catch(() => {
            clearAuthStorage();
            setAuthState({
              isAuthenticated: false,
              user: null,
              loading: false,
            });
          });
      } else {
        setAuthToken(storedAuth.token);
        setAuthState({
          isAuthenticated: true,
          user: storedAuth.user,
          loading: false,
        });
      }
    } else {
      setAuthState({
        isAuthenticated: false,
        user: null,
        loading: false,
      });
    }
  }, [refreshAccessToken]);

  const login = ({ user, token, refresh }) => {
    localStorage.setItem("auth", JSON.stringify({ user, token, refresh }));
    setAuthToken(token);
    
    setAuthState({
      isAuthenticated: true,
      user,
      loading: false,
    });
  };

  const logout = async () => {
    try {
      const auth = getStoredAuth();
      if (auth?.refresh) {
        await logoutRequest(auth.refresh);
      }
    } catch (err) {
      console.error('Logout error:', err);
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
    <AuthStatus.Provider value={{ 
      authState, 
      login, 
      logout,
      refreshAccessToken  
    }}>
      {children}
    </AuthStatus.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthStatus);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}