import { useLocation } from "react-router-dom";
import CheckoutForm from "./checkoutForm";
export default function CheckoutPage() {
  const location = useLocation();
  const contract = location.state?.contract;

  if (!contract) {
    return (
      <div
        className="error-container"
        style={{ padding: "2rem", textAlign: "center" }}
      >
        <h3><i class="fa-solid fa-triangle-exclamation" style={{fontSize:"30px"}}></i> لم يتم العثور على بيانات العقد</h3>
        <p>يرجى العودة إلى صفحة إنشاء العقد ومحاولة التوقيع مرة أخرى.</p>
      </div>
    );
  }

  return (
    <div className="checkout-page-container">
      <div className="checkout-content-wrapper">
        {/* ملخص العقد على اليمين */}
        <div className="contract-summary-sidebar">
          <div className="contract-summary-card">
            <h3 className="summary-title">
              <i
                className="fa-solid fa-clipboard-list"
                style={{ color: "#2059d5" }}
              />
              ملخص العقد
            </h3>
            <div className="summary-details">
              <div className="summary-item">
                <span className="summary-label">العنوان:</span>
                <span className="summary-value">{contract.title}</span>
              </div>

              <div className="summary-item highlight">
                <span className="summary-label">القيمة:</span>
                <span className="summary-value">
                  {contract.value} {contract.currency}
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">الأطراف:</span>
                <span className="summary-value">
                  {contract.firstParty} و {contract.secondParty}
                </span>
              </div>

              <div className="summary-item">
                <span className="summary-label">عدد البنود:</span>
                <span className="summary-value">{contract.clausesCount}</span>
              </div>

              <div className="summary-item">
                <span className="summary-label">حالة الدفع:</span>
                <span className="summary-value status-pending">
                  قيد الانتظار
                </span>
              </div>
            </div>

            <div className="summary-divider"></div>
            {/* عرض العقد و مشاركته للطرف الآخر للتوقيع -بعد المناقشة- */}
            {/* <div className="contract-actions">
              <button className="btn btn--secondary btn--sm">
                <i className="summary-icon">📄</i> عرض العقد
              </button>
              <button className="btn btn--secondary btn--sm">
                <i className="summary-icon">📧</i> مشاركة
              </button>
            </div> */}
          </div>
          {/* تعليمات الدفع  */}
          {/* <div className="payment-guide-card">
            <h4 className="guide-title">دليل الدفع الآمن</h4>
            <ul className="guide-list">
              <li className="guide-item">
                <span className="guide-icon">🔒</span>
                بياناتك مشفرة وآمنة
              </li>
              <li className="guide-item">
                <span className="guide-icon">✅</span>
                ضمان استرداد الأموال لمدة 14 يوم
              </li>
              <li className="guide-item">
                <span className="guide-icon">🔄</span>
                يمكنك إلغاء الطلب قبل التوقيع
              </li>
            </ul>
          </div> */}
        </div>

        {/* معلومات الدفع على اليسار */}
        <div className="payment-section-main">
          <div className="payment-info-card">
            <div className="payment-header">
              <h4 className="payment-title">
                <i
                  class="fa-solid fa-credit-card"
                  style={{ color: "#2059d5" }}
                ></i>
                خدمة دفع Stripe
              </h4>
            </div>

            <p className="payment-description">
              أدخل معلومات بطاقتك لإكمال عملية الدفع والتوقيع النهائي على العقد
            </p>

            <div className="payment-form-wrapper">
              <CheckoutForm
                contract={contract}
                onSuccess={(paymentResult) => {
                  console.log("✅ تم الدفع بنجاح!", paymentResult);
                  alert(`تم دفع ${contract.value} ${contract.currency} بنجاح!`);
                }}
              />
            </div>
            {/* معلومات عن طريقة الدفع مصغرة */}
            {/* <div className="payment-security-info">
              <div className="security-item">
                <span className="security-icon">🔐</span>
                <span className="security-text">SSL مشفر 256-bit</span>
              </div>
              <div className="security-item">
                <span className="security-icon">🏦</span>
                <span className="security-text">مدفوعات متوافقة مع PCI</span>
              </div>
            </div> */}
          </div>
          {/* طرق الدفع  */}
          {/* <div className="supported-cards">
            <p className="supported-cards-title">البطاقات المدعومة:</p>
            <div className="cards-icons">
              <span className="card-icon">visa</span>
              <span className="card-icon">stripe</span>
              <span className="card-icon">paypal</span>
              <span className="card-icon">🟡</span>
            </div>
          </div> */}
        </div>
      </div>

      <div className="checkout-footer">
        <p className="footer-text">
          لديك أسئلة حول الدفع؟
          <a href="#" className="footer-link">
            {" "}
            اتصل بدعمنا
          </a>
        </p>
      </div>
    </div>
  );
}
