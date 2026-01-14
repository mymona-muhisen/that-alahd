import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm";
import { stripePromise } from "../paymentPage/stripe";

export default function CheckoutPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const { invoice: receivedInvoice, contract } = location.state || {};

  const [currentInvoice, setCurrentInvoice] = useState(receivedInvoice || null);
  const [paymentStatus, setPaymentStatus] = useState(null); // null | failed
  const [paymentError, setPaymentError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // تهيئة الفاتورة
  useEffect(() => {
    if (contract && receivedInvoice) {
      setCurrentInvoice(receivedInvoice);
      return;
    }

    if (contract && !receivedInvoice) {
      setCurrentInvoice({
        id: `temp-${Date.now()}`,
        contract_id: contract.id,
        amount: contract.amount || 10.0,
        status: "pending",
        is_temp: true,
      });
    }
  }, [contract, receivedInvoice]);

  // في حال عدم وجود بيانات
  useEffect(() => {
    if (!contract && !currentInvoice && !isLoading) {
      const timer = setTimeout(() => navigate("/"), 3000);
      return () => clearTimeout(timer);
    }
  }, [contract, currentInvoice, isLoading, navigate]);

  // استقبال رسالة السيرفر كما هي
  const handlePaymentError = (serverMessage) => {
    setPaymentStatus("failed");
    setPaymentError(serverMessage);
  };

  // حالة التحميل
  if (isLoading) {
    return (
      <div className="checkout-page-container">
        <div className="loading-overlay">
          <i className="fa-solid fa-spinner fa-spin fa-2x"></i>
          <p>جاري تحضير بيانات الدفع...</p>
        </div>
      </div>
    );
  }

  // عدم وجود بيانات
  if (!currentInvoice && !contract) {
    return (
      <div className="checkout-page-container">
        <div className="error-container">
          <h3>
            <i className="fa-solid fa-triangle-exclamation"></i>
            لم يتم العثور على بيانات الدفع
          </h3>
          <p>يرجى العودة وإنشاء العقد من جديد.</p>
          <button className="btn btn--secondary" onClick={() => navigate(-1)}>
            العودة للخلف
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page-container">
      <div className="checkout-content-wrapper">

        {/* ===== ملخص الفاتورة ===== */}
        <aside className="contract-summary-sidebar">
          <div className="contract-summary-card">
            <h3 className="summary-title">
              <i
                className="fa-solid fa-file-invoice-dollar"
                style={{ color: "#635bff" }}
              />
              ملخص الفاتورة
            </h3>

            <div className="summary-details">
              <div className="summary-item">
                <span className="summary-label">رقم الفاتورة:</span>
                <span className="summary-value">
                  #{currentInvoice?.id || "جديد"}
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">رقم العقد:</span>
                <span className="summary-value">#{contract?.id}</span>
              </div>

              <div className="summary-item">
                <span className="summary-label">عنوان العقد:</span>
                <span className="summary-value">{contract?.title}</span>
              </div>

              <div className="summary-item highlight">
                <span className="summary-label">المبلغ:</span>
                <span className="summary-value payment-amount">
                  {currentInvoice?.amount || contract?.amount || 10.0} USD
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">الحالة:</span>
                <span className="summary-value status-pending">
                  قيد الانتظار
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* ===== الدفع ===== */}
        <main className="payment-section-main">
          <div className="payment-info-card">

        <div className="stripe-header">
          <h4>
            طريقة الدفع:
            <i
              className="fab fa-stripe stripe-icon"
              style={{ color: "#635bff", fontSize: "34px", marginLeft: "8px" }}
            />
          </h4>
        </div>

            {/* رسالة الخطأ من السيرفر */}
            {paymentStatus === "failed" && paymentError && (
              <div className="error-message-container">
                <div className="error-message-box">
                  <i className="fa-solid fa-exclamation-circle"></i>
                  <p>{paymentError}</p>
                  <button
                    className="btn btn--secondary btn--sm"
                    onClick={() => {
                      setPaymentStatus(null);
                      setPaymentError(null);
                    }}
                  >
                    حاول مرة أخرى
                  </button>
                </div>
              </div>
            )}

            {/* وصف الدفع */}
            {!paymentStatus && (
              <div className="payment-description">
                <p>
                  سيتم تحويلك إلى بوابة Stripe الآمنة لإتمام عملية الدفع.
                </p>
              </div>
            )}

            {/* نموذج الدفع */}
            {!paymentStatus && (
              <Elements stripe={stripePromise}>
                <CheckoutForm
                  contract={contract}
                  invoice={currentInvoice}
                  onPaymentError={handlePaymentError}
                />
              </Elements>
            )}
          </div>
        </main>
      </div>

 {/* تذييل الصفحة */}
      <div className="checkout-footer">
        <p className="footer-text">
          <i className="fa-solid fa-lock"></i>
          جميع عمليات الدفع مشفرة وآمنة.
          <a href="#" className="footer-link">
            شروط الاستخدام 
          </a> و 
          <a href="#" className="footer-link">
            سياسة الخصوصية
          </a>
        </p>
        <p className="footer-copyright">
          © {new Date().getFullYear()} نظام العقود الإلكترونية. جميع الحقوق
          محفوظة.
        </p>
      </div>
    </div>
  );
}
