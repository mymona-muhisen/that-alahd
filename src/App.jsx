import { useEffect } from "react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";

import "./Style/style.css";
import Navbar from "./Header/navbar";
import Header from "./Header/header";
import ServicesList from "./Services/servicesList";
import ContractList from "./Contracts/contractList";
import CheckoutPage from "./paymentPage/checkoutPage";
import LoginPage from "./Login/login";
import SignUpPage from "./Login/signUp";
import ProfilePage from "./components/profilePage";

import { useAuth } from "./Login/AuthStatus";

// ================= Routes Guards =================
const ProtectedRoute = ({ children }) => {
  const { authState } = useAuth();
  if (!authState.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const AuthRoute = ({ children }) => {
  const { authState } = useAuth();
  if (authState.isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

// ================= App =================
export default function App() {
  const { authState, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const authPaths = ["/login", "/signup", "/forgot-password", "/reset-password"];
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
        ⏳ جارٍ تحميل التطبيق...
      </div>
    );
  }

  return (
    <div className="App">
      {/* Navbar */}
      {!isAuthPage && authState.isAuthenticated && (
        <Navbar user={authState.user} onLogout={logout} />
      )}

      <Routes>
        {/* الرئيسية */}
        <Route
          path="/"
          element={
            <>
              <Header
                title="خدماتنا"
                subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."
              />
              <ServicesList />
              <footer>
                <p>هل لديك مشروع؟ تواصل معنا!</p>
              </footer>
            </>
          }
        />

        {/* تسجيل الدخول */}
        <Route
          path="/login"
          element={
            <AuthRoute>
              <LoginPage />
            </AuthRoute>
          }
        />

        {/* التسجيل */}
        <Route
          path="/signup"
          element={
            <AuthRoute>
              <SignUpPage />
            </AuthRoute>
          }
        />

        {/* إنشاء عقد */}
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

        {/* الدفع */}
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

        {/* الملف الشخصي */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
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
