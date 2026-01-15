import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import "./Style/buttons.css";
import "./Style/cards.css";
import "./Style/layout.css";
import "./Style/forms.css";
import "./Style/variables.css";
import ChangePassword from "./Login/ChangePassword";
import "./Style/style.css";
import Navbar from "./Header/navbar";
import Header from "./Header/header";
import ContractList from "./Contracts/contractList";
import CheckoutPage from "./paymentPage/checkoutPage";
import LoginPage from "./Login/login";
import SignUpPage from "./Login/signUp";
import ProfilePage from "./userProfile/profilePage";
import { useAuth } from "./api/AuthStatus";
import AdminDashboard from "./admin/AdminDashboard"
import Gother from "./homePage/gother";
import { ProtectedRoute, AuthRoute, AdminRoute } from "./routeGuards";
// App 
export default function App() {
  const { authState } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const authPaths = [
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password",
  ];
  const isAuthPage = authPaths.includes(location.pathname);

  useEffect(() => {
    if (!authState.isAuthenticated) {
      const protectedPaths = ["/createContract", "/checkout", "/profile"];
      if (protectedPaths.includes(location.pathname)) {
        navigate("/login", { replace: true });
      }
    }
  }, [authState.isAuthenticated, location.pathname, navigate]);

  if (authState.loading) {
    return (
      <div style={{ padding: 40, textAlign: "center" }}>
        جارٍ تحميل التطبيق...
      </div>
    );
  }

  return (
    <div className="App">
      {!isAuthPage && authState.isAuthenticated && (
        <Navbar />
      )}

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Gother />
              <footer>
                <p>هل لديك مشروع؟ تواصل معنا!</p>
              </footer>
            </>
          }
        />

        <Route
          path="/login"
          element={
            <AuthRoute>
              <LoginPage />
            </AuthRoute>
          }
        />

        <Route
          path="/signup"
          element={
            <AuthRoute>
              <SignUpPage />
            </AuthRoute>
          }
        />

        <Route
          path="/createContract"
          element={
            <ProtectedRoute>
              <>
                <Header
                  title="إنشاء العقد"
                  subtitle="أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."
                />
                <ContractList />
              </>
            </ProtectedRoute>
          }
        />

        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <>
                <Header
                  title="الدفع والتوقيع الإلكتروني"
                  subtitle="أكمل عملية الدفع لتوقيع العقد."
                />
                <CheckoutPage />
              </>
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/change-password"
          element={
            <ProtectedRoute>
              <ChangePassword />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <div style={{ padding: 40, textAlign: "center" }}>
              <h2>404 - الصفحة غير موجودة</h2>
              <Navigate to="/" replace />
            </div>
          }
        />
      </Routes>
    </div>
  );
}
