// // src/components/CheckoutForm.jsx
// import { useState } from "react";
// import { useStripe } from "@stripe/react-stripe-js";
// import { initiatePayment } from "../api/apiRequests";

// export default function CheckoutForm({ contract }) {
//   const stripe = useStripe();
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setLoading(true);
//     setError(null);

//     try {
//       if (!stripe) {
//         throw new Error("Stripe غير جاهز بعد");
//       }

//       if (!contract?.id) {
//         throw new Error("بيانات العقد غير مكتملة");
//       }

//       console.log("📦 Contract:", contract);

//       const res = await initiatePayment(contract.id);

//       if (!res.success) {
//         throw new Error(res.error?.message || "فشل إنشاء جلسة الدفع");
//       }

//       const sessionId =
//         res.data?.session_id || res.data?.stripe_session_id;

//       if (!sessionId) {
//         throw new Error("لم يتم استلام session_id من الخادم");
//       }

//       const { error: stripeError } =
//         await stripe.redirectToCheckout({ sessionId });

//       if (stripeError) {
//         throw stripeError;
//       }
//     } catch (err) {
//       console.error("❌ Payment error:", err);
//       setError(err.message || "حدث خطأ أثناء الدفع");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit}>
//       {error && (
//         <div className="error-message">
//           <i className="fa-solid fa-circle-exclamation"></i> {error}
//         </div>
//       )}

//       <button
//         type="submit"
//         disabled={loading || !stripe}
//         className="btn btn--lg btn--secondary"
//       >
//         {loading ? "جاري التوجيه..." : `ادفع ${contract.amount} $`}
//       </button>
//     </form>
//   );
// }import { useState } from "react";import { useState } from "react";
import { useStripe } from "@stripe/react-stripe-js";
import { useState } from "react";
import { initiatePayment } from "../api/apiRequests";

export default function CheckoutForm({
  contract,
  invoice,
  onPaymentError,
}) {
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

      // طلب إنشاء Stripe Session من الباك
      const res = await initiatePayment(invoice?.id || contract.id);

      if (!res.success) {
        throw new Error(
          res.error?.message ||
          res.error?.detail ||
          "فشل إنشاء جلسة الدفع"
        );
      }

      const sessionId =
        res.data?.session_id || res.data?.stripe_session_id;

      if (!sessionId) {
        throw new Error("لم يتم استلام session_id من الخادم");
      }

      // تحويل المستخدم إلى Stripe
      const { error: stripeError } =
        await stripe.redirectToCheckout({ sessionId });

      if (stripeError) {
        throw stripeError;
      }

    } catch (err) {
      console.error("❌ CheckoutForm error:", err);

      const serverMessage =
        err?.response?.data?.message ||
        err?.response?.data?.detail ||
        err?.message ||
        "حدث خطأ غير متوقع";

      setError(serverMessage);

      // تمرير رسالة السيرفر كما هي
      if (onPaymentError) {
        onPaymentError(serverMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="single-payment-form">

      {/* رسالة الخطأ – كما هي من السيرفر */}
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
