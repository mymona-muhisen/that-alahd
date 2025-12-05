import { useState } from "react";
import { useNavigate } from "react-router-dom";

const LoginPage = ({ setIsAuthenticated }) => {
  const [form, setForm] = useState({
    email: "",
    password: "",
    userName: "",
    userType: "client"
  });
  
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();
  const logo = "favIcon.png";

  const updateField = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[key];
      return newErrors;
    });
    setGeneralError("");
  };

  const validateForm = () => {
    const newErrors = {};
    let hasErrors = false;

    if (!form.userName.trim()) {
      newErrors.userName = "يجب إدخال اسم المستخدم";
      hasErrors = true;
    } else if (form.userName.length < 3) {
      newErrors.userName = "اسم المستخدم قصير جداً";
      hasErrors = true;
    }

    if (!form.email.trim()) {
      newErrors.email = "يجب إدخال البريد الإلكتروني";
      hasErrors = true;
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "صيغة البريد الإلكتروني غير صحيحة";
      hasErrors = true;
    }

    if (!form.password.trim()) {
      newErrors.password = "يجب إدخال كلمة المرور";
      hasErrors = true;
    } else if (form.password.length < 6) {
      newErrors.password = "كلمة المرور يجب أن تكون 6 أحرف على الأقل";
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

    setIsLoading(true);

    setTimeout(() => {
      localStorage.setItem("isAuthenticated", "true");
      localStorage.setItem("userEmail", form.email);
      localStorage.setItem("userName", form.userName);
      localStorage.setItem("userType", form.userType);
      
      setIsAuthenticated(true);
      
      navigate("/");
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <img
              src={logo}
              alt="ذات العهد"
              style={{
                width: "90px",
                height: "90px",
                objectFit: "contain",
              }}
            />
          </div>
          <h2>
            مرحباً بك في <span style={{ color: "#2059d5" }}>ذات العهد</span>{" "}
          </h2>
          <p>سجل الدخول للوصول إلى جميع خدماتنا القانونية</p>
        </div>

        {generalError && (
          <div className="general-error" style={{ marginBottom: "20px" }}>
            <i className="fas fa-exclamation-circle"></i> {generalError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-field">
            <label htmlFor="userName">
              <i className="fas fa-user"></i> اسم المستخدم
            </label>
            <input
              type="text"
              id="userName"
              value={form.userName}
              onChange={(e) => updateField("userName", e.target.value)}
              placeholder="ادخل اسم المستخدم"
              className="login-input"
            />
            {errors.userName && (
              <div className="field-error">{errors.userName}</div>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="email">
              <i className="fas fa-envelope"></i> البريد الإلكتروني
            </label>
            <input
              type="email"
              id="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="example@gmail.com"
              className="login-input"
            />
            {errors.email && (
              <div className="field-error">{errors.email}</div>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="password">
              <i className="fas fa-lock"></i> كلمة المرور
            </label>
            <input
              type="password"
              id="password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="اختر كلمة مرور"
              className="login-input"
            />
            {errors.password && (
              <div className="field-error">{errors.password}</div>
            )}
          </div>

          <div className="form-field user-type-selection">
            <label style={{ display: "block", marginBottom: "10px" }}>
              اختر نوع المستخدم:
            </label>

            <div className="user-type-options">
              <label className="radio-label">
                <input
                  type="radio"
                  name="userType"
                  value="client"
                  checked={form.userType === "client"}
                  onChange={(e) => updateField("userType", e.target.value)}
                />
                <div className="radio-custom">
                  <i className="fas fa-user-tie"></i>
                  <span>طالب خدمة</span>
                </div>
              </label>

              <label className="radio-label">
                <input
                  type="radio"
                  name="userType"
                  value="provider"
                  checked={form.userType === "provider"}
                  onChange={(e) => updateField("userType", e.target.value)}
                />
                <div className="radio-custom">
                  <i className="fas fa-briefcase"></i>
                  <span>مقدم خدمة</span>
                </div>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn--lg btn--secondary"
            disabled={isLoading}
            style={{ width: "100%" }}
          >
            {isLoading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i> جاري تسجيل الدخول...
              </>
            ) : (
              <>
                <i className="fas fa-sign-in-alt"></i> تسجيل الدخول
              </>
            )}
          </button>
        </form>

        <div className="login-footer">
          <p>
             لديك حساب؟ <a href="#">تسجيل الدخول</a>
          </p>
          <div className="social-login">
            <p>أو سجل الدخول باستخدام:</p>
            <div className="social-icons">
              <button className="social-btn">
                <i className="fab fa-google"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* قسم ميزات النظام */}
      <div className="login-features">
        <h3> ميزات ذات العهد</h3>
        <div className="features-grid">
          <div className="feature-item">
            <i className="fas fa-file-contract"></i>
            <h4>إنشاء عقود </h4>
            <p>أنشئ عقودًا قانونية بخطوات بسيطة</p>
          </div>
          <div className="feature-item">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <h4>تنبيهات ذكية</h4>
            <p>تنبيهات ذكية للبنود للتحذير من مشاكل قضائية مستقبلية</p>
          </div>
          <div className="feature-item">
            <i className="fas fa-lock"></i>
            <h4>توقيع إلكتروني آمن</h4>
            <p>يعتمد على التحقق عبر البريد الإلكتروني لضمان هوية الأطراف</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;