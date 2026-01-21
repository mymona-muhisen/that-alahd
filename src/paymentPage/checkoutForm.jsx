import { useState } from "react";
import { initiatePayment } from "../api/apiRequests";

export default function CheckoutForm({ contract, invoice, onPaymentError }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!contract?.id) {
        throw new Error("بيانات العقد غير مكتملة");
      }

      const res = await initiatePayment(invoice?.id || contract.id);

      if (!res.success) {
        throw new Error(
          res.error?.message ||
          res.error?.detail ||
          "فشل إنشاء جلسة الدفع"
        );
      }

      const checkoutUrl = res.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("لم يتم استلام رابط الدفع من الخادم");
      }

      // ✅ التحويل المباشر إلى Stripe
      window.location.href = checkoutUrl;

    } catch (err) {
      const message =
        err?.message ||
        "حدث خطأ غير متوقع أثناء محاولة الدفع";

      setError(message);
      onPaymentError?.(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="single-payment-form">
      {error && (
        <div className="error-message">
          <i className="fa-solid fa-circle-exclamation"></i>
          <span>{error}</span>
        </div>
      )}

      <div className="stripe-payment-option">
        <button
          type="submit"
          disabled={loading}
          className="btn btn--lg btn--secondary payment-button"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-spinner fa-spin"></i>
              <span> جاري التوجيه...</span>
            </>
          ) : (
            <>
              <i className="fa-solid fa-credit-card"></i>
              <span>
                ادفع {invoice?.amount || contract?.amount || 10.0} $
              </span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
