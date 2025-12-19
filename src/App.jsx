import "./Style/style.css";
import { useState } from "react";
import { Route, Routes, Navigate, useLocation } from "react-router-dom";import Navbar from "./Header/navbar";
import Header from "./Header/header";
import ServicesList from "./Services/servicesList";
import ContractList from "./Contracts/contractList";
import CheckoutPage from "./paymentPage/checkoutPage";
import LoginPage from "./Login/login";
import SignUp from "./Login/signUp"



function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem("isAuthenticated") === "true";
  });

  const location = useLocation();

  // ✅ ServiceGuard للصفحات المحمية
  const ServiceGuard = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    return children;
  };

  // ✅ PublicRoute للصفحات العامة فقط
  const PublicRoute = ({ children }) => {
    if (isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    return children;
  };

  const handleLogin = (userData) => {
    setIsAuthenticated(true);
    localStorage.setItem("isAuthenticated", "true");
    
    if (userData) {
      localStorage.setItem("userEmail", userData.email || "");
      localStorage.setItem("userName", userData.userName || "");
      localStorage.setItem("userType", userData.userType || "client");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userName");
    localStorage.removeItem("userType");
  };

  return (
    <div className="App">
          {isAuthenticated && (
        <Navbar
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
          onLogout={handleLogout}
        />
      )}
      <Routes>
        {/* ⭐ الصفحة الرئيسية - عامة للجميع */}
        <Route
          path="/"
          element={
            <>
              <Header
                title="خدماتنا"
                subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."
              />
              <ServicesList isAuthenticated={isAuthenticated} />
              <footer>
                <p>هل لديك مشروع؟ تواصل معنا!</p>
              </footer>
            </>
          }
        />

        {/* ⭐ تسجيل الدخول - عامة للغير مسجلين فقط */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage onLogin={handleLogin} />
            </PublicRoute>
          }
        />

        {/* ⭐ التسجيل - عامة للغير مسجلين فقط */}
        <Route
          path="/signup"
          element={
            <PublicRoute>
              <SignUp onSignup={handleLogin} />
            </PublicRoute>
          }
        />

        {/* ⭐ إنشاء العقد - محمية */}
        <Route
          path="/createContract"
          element={
            <ServiceGuard>
              <>
                <Header
                  title="إنشاء العقد"
                  subtitle="أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."
                />
                <ContractList />
              </>
            </ServiceGuard>
          }
        />

        {/* ⭐ الدفع - محمية */}
        <Route
          path="/checkout"
          element={
            <ServiceGuard>
              <>
                <Header
                  title="الدفع والتوقيع الإلكتروني"
                  subtitle="أكمل عملية الدفع لتوقيع العقد."
                />
                <CheckoutPage />
                <footer>
                  <p className="footer-text">
                    لديك أسئلة حول الدفع؟
                    <a href="#" className="footer-link">
                      اتصل بدعمنا
                    </a>
                  </p>
                </footer>
              </>
            </ServiceGuard>
          }
        />

        {/* ⭐ صفحة 404 */}
        <Route
          path="*"
          element={
            <div style={{ padding: "40px", textAlign: "center" }}>
              <h2>404 - الصفحة غير موجودة</h2>
              <p>الصفحة التي تبحث عنها غير موجودة.</p>
              <Navigate to="/" replace />
            </div>
          }
        />
      </Routes>
    </div>
  );
}

export default App;