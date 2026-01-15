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
      setMessage("لا يوجد معرف للجلسة");
      return;
    }

    successPayment(sessionId)
      .then((res) => {
        if (res.success) {
          setStatus(res.data.success ? "success" : "failed");
          setMessage(res.data.message);
        } else {
          setStatus("error");
          setMessage(res.error?.message ||
                    res.error?.detail ||
                    res.error ||
                    "خطأ في الدفع");
        }
      })
      // eslint-disable-next-line no-unused-vars
      .catch((error) => {
        setStatus("error");
        setMessage("حدث خطأ في التحقق من الدفع");
      });
  }, [params]);

  return (
    <div className="payment-result-page">
      {status === "loading" && (
        <div className="loading-state">
          <i className="fa-solid fa-spinner fa-spin fa-2x"></i>
          <p>جاري التحقق من الدفع...</p>
        </div>
      )}

      {status === "success" && (
        <div className="success-state">
          <i className="fa-solid fa-circle-check fa-3x" style={{ color: "green" }}></i>
          <h3>{message || "تم الدفع بنجاح!"}</h3>
          <p>سيتم توجيهك إلى صفحة العقد خلال لحظات...</p>
          <button 
            className="btn btn--primary" 
            onClick={() => navigate("/contracts")}
          >
            عرض العقود
          </button>
        </div>
      )}

      {(status === "failed" || status === "error") && (
        <div className="error-state">
          <i className="fa-solid fa-circle-exclamation fa-3x" style={{ color: "red" }}></i>
          <h3>{message || "حدث خطأ أثناء الدفع"}</h3>
          <button 
            className="btn btn--secondary" 
            onClick={() => navigate("/checkout")}
          >
            العودة لمحاولة أخرى
          </button>
          <button 
            className="btn btn--outline" 
            onClick={() => navigate("/")}
          >
            العودة للرئيسية
          </button>
        </div>
      )}
    </div>
  );
}