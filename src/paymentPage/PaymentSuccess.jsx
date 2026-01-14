import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { successPayment } from "../api/apiRequests";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState(null);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const sessionId = params.get("session_id");

    if (!sessionId) {
      setStatus("error");
      setMessage("No session ID");
      return;
    }

    successPayment(sessionId).then((res) => {
      if (res.success) {
        setStatus(res.data.success ? "success" : "failed");
        setMessage(res.data.message);
      } else {
        setStatus("error");
        setMessage(
          res.error?.message ||
          res.error?.detail ||
          res.error ||
          "Payment error"
        );
      }
    });
  }, []);

  return (
    <div className="payment-result-page">
      {status === "loading" && <p>جاري التحقق من الدفع...</p>}

      {status === "success" && (
        <div className="success">
          <h3>✅ {message}</h3>
          <button onClick={() => navigate("/")}>العودة</button>
        </div>
      )}

      {status !== "loading" && status !== "success" && (
        <div className="error">
          <h3>❌ {message}</h3>
          <button onClick={() => navigate("/")}>العودة</button>
        </div>
      )}
    </div>
  );
}
