import { useAuth } from "./api/AuthStatus";

export const ProtectedRoute = ({ children }) => {
  const { authState } = useAuth();
  if (!authState.isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

export const AuthRoute = ({ children }) => {
  const { authState } = useAuth();
  if (authState.isAuthenticated) return <Navigate to="/" replace />;
  return children;
};

export const AdminRoute = ({ children }) => {
  const { authState } = useAuth();
  
  if (!authState.isAuthenticated) return <Navigate to="/login" replace />;
  
  const isAdmin = Boolean(
    authState.user?.is_admin ||
    authState.user?.is_staff ||
    authState.user?.is_superuser
  );
  
  if (!isAdmin) return <AccessDenied />;
  return children;
};