import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { register as authRegister, getUserTypes } from "../api/apiRequests";
import { useAuth } from "../api/AuthStatus";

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
  const [loadingTypes, setLoadingTypes] = useState(true);

  const navigate = useNavigate();
  const { login } = useAuth();
  const emailInputRef = useRef(null);

  const defaultUserTypes = [
    { value: "citizen", label: "مواطن" },
    { value: "lawyer", label: "محامي" },
    { value: "employee", label: "موظف" },
  ];

  useEffect(() => {
    if (emailInputRef.current) emailInputRef.current.focus();
    loadUserTypes();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadUserTypes = async () => {
    setLoadingTypes(true);
    try {
      const result = await getUserTypes();
      
      if (result && result.data && result.data.data && Array.isArray(result.data.data)) {
        setUserTypes(result.data.data);
      } else {
        setUserTypes(defaultUserTypes);
      }
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      setUserTypes(defaultUserTypes);
    } finally {
      setLoadingTypes(false);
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
        full_name: form.fullName,
        email: form.email,
        phone_number: form.phone.replace(/\s|-/g, ""),
        password: form.password,
        password2: form.confirmPassword,
        user_type: form.userType,
      });

      if (result && result.success) {
        if (result.tokens) {
          const { access, refresh } = result.tokens;
          login({
            user: result.user || result.data,
            token: access,
            refresh: refresh,
          });
          navigate("/", { replace: true });
        } else if (result.data && result.data.tokens) {
          const { access, refresh } = result.data.tokens;
          login({
            user: result.data.user || result.data,
            token: access,
            refresh: refresh,
          });
          navigate("/", { replace: true });
        } else {
          setGeneralError("لم يتم استلام بيانات الدخول من الخادم");
        }
      } else {
        if (result && result.message) {
          setGeneralError(result.message);
        } else if (result && result.error) {
          if (typeof result.error === 'object') {
            setGeneralError(JSON.stringify(result.error));
          } else {
            setGeneralError(result.error);
          }
        } else {
          setGeneralError("حدث خطأ أثناء إنشاء الحساب");
        }
      }
    } catch (err) {
      if (err.response?.data) {
        const data = err.response.data;
        
        if (typeof data === 'string') {
          setGeneralError(data);
        } else if (data.detail) {
          setGeneralError(data.detail);
        } else if (data.message) {
          setGeneralError(data.message);
        } else if (typeof data === 'object') {
          const fieldErrors = {};
          let hasFieldErrors = false;
          
          for (let key in data) {
            if (Array.isArray(data[key])) {
              fieldErrors[key] = data[key].join(" ");
              hasFieldErrors = true;
            } else if (typeof data[key] === 'string') {
              fieldErrors[key] = data[key];
              hasFieldErrors = true;
            }
          }
          
          if (hasFieldErrors) {
            setErrors(fieldErrors);
            setGeneralError("توجد أخطاء في البيانات المدخلة");
          } else {
            setGeneralError("بيانات التسجيل غير صحيحة");
          }
        } else {
          setGeneralError("حدث خطأ أثناء إنشاء الحساب");
        }
      } else if (err.message) {
        setGeneralError(err.message);
      } else {
        setGeneralError("حدث خطأ في الاتصال بالخادم");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatPhone = (value) => {
    const numbers = value.replace(/\D/g, "").substring(0, 10);
    if (numbers.length > 2)
      return `09${numbers.substring(2, 5)} ${numbers.substring(5, 8)} ${numbers.substring(8)}`;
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
              className={`login-input ${errors.confirmPassword ? "input-error" : ""}`}
              disabled={loading}
            />
            {errors.confirmPassword && (
              <div className="field-error">
                <i className="fas fa-exclamation-circle"></i> {errors.confirmPassword}
              </div>
            )}
          </div>

          <div className="form-field user-type-selection">
            <label>
              <i className="fas fa-user-tag"></i> اختر نوع المستخدم: *
            </label>
            
            {loadingTypes ? (
              <div className="loading-types" style={{ 
                padding: "15px", 
                textAlign: "center",
                backgroundColor: "var(--color-gray-10)",
                borderRadius: "8px",
                marginTop: "10px"
              }}>
                <i className="fas fa-spinner fa-spin" style={{ marginRight: "8px" }}></i>
                جاري تحميل أنواع المستخدمين...
              </div>
            ) : (
              <>
                {errors.userType && (
                  <div className="field-error" style={{ marginTop: "5px" }}>
                    <i className="fas fa-exclamation-circle"></i> {errors.userType}
                  </div>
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
              </>
            )}
          </div>

          <button
            type="submit"
            className="btn btn--lg btn--secondary"
            disabled={loading || loadingTypes}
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
          <p style={{ marginTop: "8px", fontSize: "0.85rem" }}>
            بالتسجيل فإنك توافق على{" "}
            <Link to="/terms" className="footer-link">الشروط والأحكام</Link> و{" "}
            <Link to="/privacy" className="footer-link">سياسة الخصوصية</Link>
          </p>
        </div>
      </div>
    </div>
  );
}