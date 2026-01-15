import { useState } from "react";
import { useStripe } from "@stripe/react-stripe-js";
import { initiatePayment } from "../api/apiRequests";

export default function CheckoutForm({ contract, invoice, onPaymentError }) {
  const stripe = useStripe();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!stripe) {
        throw new Error("Stripe غير جاهز بعد");
      }

      if (!contract?.id) {
        throw new Error("بيانات العقد غير مكتملة");
      }

      const res = await initiatePayment(invoice?.id || contract.id);

      if (!res.success) {
        const message = res.error?.message ||
                      res.error?.detail ||
                      res.error ||
                      "فشل إنشاء جلسة الدفع من الخادم";
        setError(message);
        if (onPaymentError) onPaymentError(message);
        return;
      }

      const sessionId = res.data?.session_id || 
                       res.data?.stripe_session_id;

      if (!sessionId) {
        throw new Error("لم يتم استلام session_id من الخادم");
      }

      const { error: stripeError } = await stripe.redirectToCheckout({ 
        sessionId 
      });

      if (stripeError) {
        throw stripeError;
      }
    } catch (err) {
      const serverMessage = err?.response?.data?.message ||
                          err?.response?.data?.detail ||
                          err?.message ||
                          "حدث خطأ غير متوقع";
      setError(serverMessage);
      if (onPaymentError) onPaymentError(serverMessage);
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
          disabled={loading || !stripe}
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