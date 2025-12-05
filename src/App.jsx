import "./Style/style.css";
import { useState, useEffect } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import Navbar from "./Header/navbar";
import Header from "./Header/header";
import ServicesList from "./Services/servicesList";
import ContractList from "./Contracts/contractList";
import CheckoutPage from "./paymentPage/checkoutPage";
import LoginPage from "./Login/login";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // التحقق من حالة تسجيل الدخول عند تحميل التطبيق
    const authStatus = localStorage.getItem("isAuthenticated") === "true";
    setIsAuthenticated(authStatus);
  }, []);

  // حماية المسارات
  const ProtectedRoute = ({ children }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" />;
    }
    return children;
  };

  return (
    <div className="App">
      {isAuthenticated && (
        <Navbar
          isAuthenticated={isAuthenticated}
          setIsAuthenticated={setIsAuthenticated}
        />
      )}

      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" />
            ) : (
              <LoginPage setIsAuthenticated={setIsAuthenticated} />
            )
          }
        />

        <Route
          path="/"
          element={
            <ProtectedRoute>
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
            </ProtectedRoute>
          }
        />

        <Route
          path="/createContract"
          element={
            <ProtectedRoute>
              <>
                <Header
                  title="إنشاء العقد"
                  subtitle=" أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."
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
                  title="الدفع و التوقيع الإلكتروني"
                  subtitle=" أكمل عملية الدفع لتوقيع العقد."
                />
                <CheckoutPage />
                <footer>
                  <p className="footer-text">
                    لديك أسئلة حول الدفع؟
                    <a href="#" className="footer-link">
                      {" "}
                      اتصل بدعمنا
                    </a>
                  </p>
                </footer>
              </>
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}

export default App;

// import "./Style/style.css";
// import Header from "./Header/header";
// import ServicesList from "./Services/servicesList";
// import ContractList from "./Contracts/contractList";
// import { Route, Routes } from "react-router-dom";
// import CheckoutForm from "./paymentPage/checkoutForm";
// import CheckoutPage from "./paymentPage/checkoutPage";

// function App() {
//   return (
//     <div className="App">
//       <Routes>
//         <Route
//           path="/"
//           element={
//             <>
//               <Header
//                 title="خدماتنا"
//                 subtitle="نقدم مجموعة شاملة من الخدمات القانونية الرقمية لتلبية جميع احتياجاتك."
//               />
//               <ServicesList />
//               <footer>
//                 <p>هل لديك مشروع؟ تواصل معنا!</p>
//               </footer>
//             </>
//           }
//         />
//         <Route
//           path="/createContract"
//           element={
//             <>
//               <Header
//                 title="إنشاء العقد"
//                 subtitle=" أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."
//               />
//               <ContractList />
//             </>
//           }
//         />
//         <Route
//           path="/checkout"
//           element={
//             <>
//               <Header
//                 title="الدفع و التوقيع الإلكتروني"
//                 subtitle=" أكمل عملية الدفع لتوقيع العقد."
//               />
//               <CheckoutPage />
//               <footer>
//                 <p className="footer-text">
//                   لديك أسئلة حول الدفع؟
//                   <a href="#" className="footer-link">
//                     {" "}
//                     اتصل بدعمنا
//                   </a>
//                 </p>
//               </footer>
//             </>
//           }
//         />
//         {/* <Route path="/payment/success" element={<PaymentSuccessPage />} /> */}
//       </Routes>
//     </div>
//   );
// }

// export default App;
