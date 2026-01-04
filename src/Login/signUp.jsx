// src/Login/signUp.jsx
import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as authRegister, getUserTypes } from "../api/apiRequests";
import { useAuth } from "../Login/AuthStatus";

export default function SignUpPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    userType: "citizen",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userTypes, setUserTypes] = useState([]);

  const navigate = useNavigate();
  const { login } = useAuth();
  const emailInputRef = useRef(null);

  useEffect(() => {
    if (emailInputRef.current) emailInputRef.current.focus();
    loadUserTypes();
  }, []);

  const loadUserTypes = async () => {
    try {
      const result = await getUserTypes();
      if (result.success) {
        setUserTypes(result.data);
      } else {
        setUserTypes([
          {
            value: "citizen",
            label: "مواطن",
          },
          {
            value: "lawyer",
            label: "محامي",
          },
          {
            value: "employee",
            label: "موظف",
          },
        ]);
      }
    } catch (error) {
      console.error("خطأ في جلب أنواع المستخدمين:", error);
    }
  };

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[key];
      return newErrors;
    });
    setGeneralError("");
  };

  const validateForm = () => {
    const newErrors = {};
    let hasErrors = false;

    if (!form.fullName.trim()) {
      newErrors.fullName = "يجب إدخال الاسم الكامل";
      hasErrors = true;
    } else if (form.fullName.length < 3) {
      newErrors.fullName = "الاسم قصير جداً";
      hasErrors = true;
    }

    if (!form.email.trim()) {
      newErrors.email = "يجب إدخال البريد الإلكتروني";
      hasErrors = true;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "صيغة البريد الإلكتروني غير صحيحة";
      hasErrors = true;
    }

    const cleanedPhone = form.phone.replace(/\s|-/g, "");
    if (!form.phone.trim()) {
      newErrors.phone = "يجب إدخال رقم الهاتف";
      hasErrors = true;
    } else if (!/^09\d{8}$/.test(cleanedPhone)) {
      newErrors.phone = "رقم الهاتف يجب أن يبدأ بـ 09 ويتكون من 10 أرقام";
      hasErrors = true;
    }

    if (!form.password.trim()) {
      newErrors.password = "يجب إدخال كلمة المرور";
      hasErrors = true;
    } else if (form.password.length < 8) {
      newErrors.password = "كلمة المرور يجب أن تكون 8 أحرف على الأقل";
      hasErrors = true;
    }

    if (!form.confirmPassword.trim()) {
      newErrors.confirmPassword = "يجب تأكيد كلمة المرور";
      hasErrors = true;
    } else if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = "كلمة المرور غير متطابقة";
      hasErrors = true;
    }

    if (!form.userType) {
      newErrors.userType = "يجب اختيار نوع المستخدم";
      hasErrors = true;
    }

    setErrors(newErrors);
    return !hasErrors;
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
      const result = await authRegister({
        fullName: form.fullName,
        email: form.email,
        phone: form.phone.replace(/\s|-/g, ""),
        password: form.password,
        confirmPassword: form.confirmPassword,
        userType: form.userType,
      });

      if (result.success) {
        login(result.data.user);
        navigate("/", { replace: true });
      } else {
        // إذا الباك أرسل رسائل حقول
        if (result.fieldErrors) {
          setErrors(result.fieldErrors);
        } else if (result.error) {
          setGeneralError(result.error);
        } else {
          setGeneralError("حدث خطأ أثناء إنشاء الحساب");
        }
      }
    } catch (err) {
      if (err.response?.data) {
        const data = err.response.data;

        const fieldErrors = {};
        for (let key in data) {
          if (Array.isArray(data[key])) {
            fieldErrors[key] = data[key].join(" ");
          } else {
            fieldErrors[key] = data[key];
          }
        }
        setErrors(fieldErrors);

        if (data.detail) setGeneralError(data.detail);
        else if (!Object.keys(fieldErrors).length)
          setGeneralError("حدث خطأ أثناء إنشاء الحساب");
      } else {
        setGeneralError("حدث خطأ أثناء إنشاء الحساب");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (value) => {
    const numbers = value.replace(/\D/g, "").substring(0, 10);
    if (numbers.length > 2)
      return `09${numbers.substring(2, 5)} ${numbers.substring(
        5,
        8
      )} ${numbers.substring(8)}`;
    else return numbers;
  };

  const logo = "favIcon.png";

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <img
              src={logo}
              alt="ذات العهد"
              style={{ width: "90px", height: "90px", objectFit: "contain" }}
            />
          </div>
          <h2>
            أنشئ حسابك في <span style={{ color: "#2059d5" }}>ذات العهد</span>
          </h2>
          <p>انضم إلينا للاستفادة من جميع خدماتنا القانونية</p>
        </div>

        {generalError && (
          <div className="general-error" style={{ marginBottom: "20px" }}>
            <i className="fas fa-exclamation-circle"></i> {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          {/* الاسم الكامل */}
          <div className="form-field">
            <label htmlFor="fullName">
              <i className="fas fa-user"></i> الاسم الكامل *
            </label>
            <input
              type="text"
              id="fullName"
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              placeholder="ادخل اسمك الكامل"
              className={`login-input ${errors.fullName ? "input-error" : ""}`}
              disabled={loading}
            />
            {errors.fullName && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i> {errors.fullName}
              </div>
            )}
          </div>

          {/* البريد الإلكتروني */}
          <div className="form-field">
            <label htmlFor="email">
              <i className="fas fa-envelope"></i> البريد الإلكتروني *
            </label>
            <input
              ref={emailInputRef}
              type="email"
              id="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="example@gmail.com"
              className={`login-input ${errors.email ? "input-error" : ""}`}
              disabled={loading}
              autoComplete="email"
            />
            {errors.email && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i> {errors.email}
              </div>
            )}
          </div>

          {/* رقم الهاتف */}
          <div className="form-field">
            <label htmlFor="phone">
              <i className="fas fa-phone"></i> رقم الهاتف *
            </label>
            <input
              type="tel"
              id="phone"
              value={form.phone}
              onChange={(e) =>
                updateField("phone", formatPhone(e.target.value))
              }
              placeholder="مثال: 0912 345 678"
              className={`login-input ${errors.phone ? "input-error" : ""}`}
              disabled={loading}
              maxLength="13"
            />
            {errors.phone && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i> {errors.phone}
              </div>
            )}
          </div>

          {/* كلمة المرور */}
          <div className="form-field">
            <label htmlFor="password">
              <i className="fas fa-lock"></i> كلمة المرور *
            </label>
            <input
              type="password"
              id="password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="اختر كلمة مرور قوية (8 أحرف على الأقل)"
              className={`login-input ${errors.password ? "input-error" : ""}`}
              disabled={loading}
            />
            {errors.password && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i> {errors.password}
              </div>
            )}
          </div>

          {/* تأكيد كلمة المرور */}
          <div className="form-field">
            <label htmlFor="confirmPassword">
              <i className="fas fa-lock"></i> تأكيد كلمة المرور *
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={form.confirmPassword}
              onChange={(e) => updateField("confirmPassword", e.target.value)}
              placeholder="أعد إدخال كلمة المرور"
              className={`login-input ${
                errors.confirmPassword ? "input-error" : ""
              }`}
              disabled={loading}
            />
            {errors.confirmPassword && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i>{" "}
                {errors.confirmPassword}
              </div>
            )}
          </div>

          {/* نوع المستخدم */}
          <div className="form-field user-type-selection">
            <label>اختر نوع المستخدم: *</label>
            {errors.userType && (
              <div className="field-error">{errors.userType}</div>
            )}
            <div className="user-type-options">
              {userTypes.map((type) => (
                <label key={type.value} className="radio-label">
                  <input
                    type="radio"
                    name="userType"
                    value={type.value}
                    checked={form.userType === type.value}
                    onChange={(e) => updateField("userType", e.target.value)}
                    disabled={loading}
                  />
                  <div className="radio-custom">
                    <span>{type.label}</span>
                    {type.description && <small>{type.description}</small>}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--lg btn--secondary"
            disabled={loading}
            style={{ width: "100%", marginTop: "20px" }}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> جاري إنشاء الحساب...
              </>
            ) : (
              <>
                <i className="fas fa-user-plus"></i> إنشاء حساب جديد
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>
            لديك حساب؟ <Link to="/login">سجل الدخول الآن</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
