import { useAuth } from "./api/AuthStatus";
import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
};

export const AuthRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;
  return children;
};

const AccessDenied = () => (
  <div style={{ padding: 40, textAlign: "center" }}>
    <h2> الوصول مرفوض</h2>
    <p>ليس لديك صلاحيات للوصول إلى هذه الصفحة</p>
  </div>
);

export const AdminRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  const isAdmin = Boolean(
    user?.is_admin ||
    user?.is_staff ||
    user?.is_superuser
  );
  
  if (!isAdmin) return <AccessDenied />;
  return children;
};