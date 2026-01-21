import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { successPayment } from "../api/apiRequests";

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const [status, setStatus] = useState("loading"); // loading | success | failed | error
  const [message, setMessage] = useState("");

  useEffect(() => {
    const sessionId = params.get("session_id");

    if (!sessionId) {
      setStatus("error");
      setMessage("معرّف جلسة الدفع غير موجود");
      return;
    }

    successPayment(sessionId)
      .then((res) => {
        if (!res.success) {
          setStatus("error");
          setMessage(
            res.error?.message ||
            res.error?.detail ||
            "فشل التحقق من الدفع"
          );
          return;
        }

        if (res.data?.success) {
          setStatus("success");
          setMessage(res.data.message || "تم الدفع بنجاح");
        } else {
          setStatus("failed");
          setMessage(
            res.data?.message ||
            "لم يكتمل الدفع"
          );
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("حدث خطأ أثناء الاتصال بالخادم");
      });
  }, [params]);

  return (
    <div className="payment-result-page">
      {status === "loading" && (
        <div className="loading-state">
          <i className="fa-solid fa-spinner fa-spin fa-2x"></i>
          <p>جاري التحقق من حالة الدفع...</p>
        </div>
      )}

      {status === "success" && (
        <div className="success-state">
          <i
            className="fa-solid fa-circle-check fa-3x"
            style={{ color: "green" }}
          ></i>
          <h3>{message}</h3>
          <p>تم تأكيد الدفع بنجاح.</p>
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
          <i
            className="fa-solid fa-circle-exclamation fa-3x"
            style={{ color: "red" }}
          ></i>
          <h3>{message}</h3>
          <div className="actions">
            <button
              className="btn btn--secondary"
              onClick={() => navigate("/checkout")}
            >
              المحاولة مرة أخرى
            </button>
            <button
              className="btn btn--outline"
              onClick={() => navigate("/")}
            >
              العودة للرئيسية
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
