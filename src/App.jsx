import "./Style/style.css";
import Header from "./Header/header";
import ServicesList from "./Services/servicesList";
import ContractList from "./Contracts/contractList";
import { Route, Routes } from "react-router-dom";
import CheckoutForm from "./paymentPage/checkoutForm";
import CheckoutPage from "./paymentPage/checkoutPage";

function App() {
  return (
    <div className="App">
      <Routes>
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
        <Route
          path="/createContract"
          element={
            <>
              <Header
                title="إنشاء العقد"
                subtitle=" أنشئ عقدًا من الصفر أو استخدم قالب جاهز للتعديل."
              />
              <ContractList />
            </>
          }
        />
        <Route
          path="/checkout"
          element={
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
          }
        />
        {/* <Route path="/payment/success" element={<PaymentSuccessPage />} /> */}
      </Routes>
    </div>
  );
}

export default App;
