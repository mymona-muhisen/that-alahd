import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginRequest } from "../api/apiRequests";
import { useAuth } from "../api/AuthStatus";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const emailInputRef = useRef(null);
  const logo = "favIcon.png";

  useEffect(() => {
    emailInputRef.current?.focus();
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setGeneralError("");
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "يجب إدخال البريد الإلكتروني";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = "صيغة البريد الإلكتروني غير صحيحة";
    }

    if (!form.password.trim()) {
      nextErrors.password = "يجب إدخال كلمة المرور";
    } else if (form.password.length < 8) {
      nextErrors.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError("");

    if (!validateForm()) {
      setGeneralError("توجد أخطاء في النموذج");
      return;
    }

    setLoading(true);

    try {
      const result = await loginRequest(form.email, form.password);

      if (!result || !result.success) {
        const errorMsg = result?.error?.message || 
                        result?.message || 
                        result?.error || 
                        "فشل تسجيل الدخول";
        setGeneralError(errorMsg);
        return;
      }

      let accessToken = null;
      let refreshToken = null;
      let userData = null;
      
      if (result.data?.access) {
        accessToken = result.data.access;
        refreshToken = result.data.refresh;
        userData = result.data.user;
      } else if (result.data?.data?.tokens?.access) {
        accessToken = result.data.data.tokens.access;
        refreshToken = result.data.data.tokens.refresh;
        userData = result.data.data.user;
      } else if (result.data?.data?.access) {
        accessToken = result.data.data.access;
        refreshToken = result.data.data.refresh;
        userData = result.data.data.user;
      } else if (result.data?.tokens?.access) {
        accessToken = result.data.tokens.access;
        refreshToken = result.data.tokens.refresh;
        userData = result.data.user;
      } else if (result.tokens?.access) {
        accessToken = result.tokens.access;
        refreshToken = result.tokens.refresh;
        userData = result.user;
      } else if (result.access) {
        accessToken = result.access;
        refreshToken = result.refresh;
        userData = result.user || result.data;
      }
      
      if (!accessToken) {
        setGeneralError("لم يتم استلام بيانات الدخول من الخادم");
        return;
      }

      login({
        user: userData || { email: form.email },
        token: accessToken,
        refresh: refreshToken,
      });

      navigate("/", { replace: true });
      
    } catch (error) {
      let errorMessage = "حدث خطأ أثناء تسجيل الدخول";
      
      if (error.response?.data) {
        const data = error.response.data;
        
        if (data.detail) {
          errorMessage = data.detail;
        } else if (data.non_field_errors) {
          errorMessage = Array.isArray(data.non_field_errors) 
            ? data.non_field_errors.join(" ")
            : data.non_field_errors;
        } else if (data.error) {
          errorMessage = typeof data.error === 'object' 
            ? JSON.stringify(data.error)
            : data.error;
        } else if (typeof data === 'string') {
          errorMessage = data;
        } else if (data.message) {
          errorMessage = data.message;
        }
      } else if (error.message) {
        errorMessage = error.message;
      } else if (error.error) {
        errorMessage = typeof error.error === 'object'
          ? JSON.stringify(error.error)
          : error.error;
      }
      
      setGeneralError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <img
              src={logo}
              alt="ذات العهد"
              style={{ width: 90, height: 90, objectFit: "contain" }}
            />
          </div>

          <h2>
            مرحباً بعودتك إلى{" "}
            <span style={{ color: "#2059d5" }}>ذات العهد</span>
          </h2>

          <p>سجل الدخول للاستمرار في استخدام خدماتنا القانونية</p>
        </div>

        {generalError && (
          <div className="general-error">
            <i className="fas fa-exclamation-circle" /> {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label htmlFor="email">
              <i className="fas fa-envelope" /> البريد الإلكتروني *
            </label>

            <input
              ref={emailInputRef}
              id="email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={`login-input ${errors.email ? "input-error" : ""}`}
              placeholder="example@gmail.com"
              autoComplete="email"
              disabled={loading}
            />

            {errors.email && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle" /> {errors.email}
              </div>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">
              <i className="fas fa-lock" /> كلمة المرور *
            </label>

            <input
              id="password"
              type="password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              className={`login-input ${errors.password ? "input-error" : ""}`}
              placeholder="أدخل كلمة المرور"
              autoComplete="current-password"
              disabled={loading}
            />

            {errors.password && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle" /> {errors.password}
              </div>
            )}
          </div>

          <div className="login-links">
            <Link to="/forgot-password">
              <i className="fas fa-key" /> نسيت كلمة المرور؟
            </Link>
          </div>

          <button
            type="submit"
            className="btn btn--lg btn--secondary"
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin" /> جاري تسجيل الدخول...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt" /> تسجيل الدخول
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>
            ليس لديك حساب؟ <Link to="/signup">إنشاء حساب جديد</Link>
          </p>
        </div>
      </div>

      <div className="login-features">
        <h3>مزايا نظامنا</h3>

        <div className="features-grid">
          <div className="feature-item">
            <i className="fas fa-shield-alt" />
            <h4>حماية متقدمة</h4>
            <p>جميع بياناتك محمية بتقنيات تشفير متقدمة</p>
          </div>

          <div className="feature-item">
            <i className="fas fa-file-contract" />
            <h4>عقود ذكية</h4>
            <p>أنشئ ووقّع العقود بسهولة وأمان</p>
          </div>

          <div className="feature-item">
            <i className="fas fa-headset" />
            <h4>دعم فني</h4>
            <p>فريق دعم فني متاح على مدار الساعة</p>
          </div>
        </div>
      </div>
    </div>
  );
}