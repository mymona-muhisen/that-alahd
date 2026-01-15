import { useState } from "react";
import { changePasswordRequest } from "../api/apiRequests";
import { useNavigate } from "react-router-dom";

export default function ChangePassword() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);

    const result = await changePasswordRequest(form);

    if (result.success) {
      const successMessage = result.data?.message || "تم تغيير كلمة المرور بنجاح";
      alert(` ${successMessage}`);
      setTimeout(() => navigate("/profile"), 1000);
    } else {
      const errorData = result.error?.serverData || {};
      let errorMessage = "";
      
      if (errorData.error) {
        errorMessage = errorData.error;
      } else if (errorData.errors) {
        const errors = [];
        
        if (errorData.errors.current_password) {
          const msg = Array.isArray(errorData.errors.current_password)
            ? errorData.errors.current_password.join(' • ')
            : errorData.errors.current_password;
          errors.push(` كلمة المرور الحالية: ${msg}`);
        }
        
        if (errorData.errors.new_password) {
          const msg = Array.isArray(errorData.errors.new_password)
            ? errorData.errors.new_password.join(' • ')
            : errorData.errors.new_password;
          errors.push(` كلمة المرور الجديدة: ${msg}`);
        }
        
        if (errorData.errors.confirm_password) {
          const msg = Array.isArray(errorData.errors.confirm_password)
            ? errorData.errors.confirm_password.join(' • ')
            : errorData.errors.confirm_password;
          errors.push(` تأكيد كلمة المرور: ${msg}`);
        }
        
        errorMessage = errors.join('\n\n');
      } else if (errorData.detail) {
        errorMessage = errorData.detail;
      } else if (result.error?.message) {
        errorMessage = result.error.message;
      } else {
        errorMessage = "فشل تغيير كلمة المرور";
      }
      
      setErrors({ general: errorMessage });
    }
    
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <h2>
        <i className="fa-solid fa-key"></i> تغيير كلمة المرور
      </h2>

      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="كلمة المرور الحالية"
          required
          onChange={(e) => {
            setForm({ ...form, current_password: e.target.value });
            setErrors({ ...errors, current_password: "" });
          }}
        />
        {errors.current_password && (
          <p className="field-error">{errors.current_password}</p>
        )}

        <input
          type="password"
          placeholder="كلمة المرور الجديدة"
          required
          onChange={(e) => {
            setForm({ ...form, new_password: e.target.value });
            setErrors({ ...errors, new_password: "" });
          }}
        />
        {errors.new_password && (
          <p className="field-error">{errors.new_password}</p>
        )}

        <input
          type="password"
          placeholder="تأكيد كلمة المرور الجديدة"
          required
          onChange={(e) => {
            setForm({ ...form, confirm_password: e.target.value });
            setErrors({ ...errors, confirm_password: "" });
          }}
        />
        {errors.confirm_password && (
          <p className="field-error">{errors.confirm_password}</p>
        )}
        {errors.general && (
          <p className="field-error center">{errors.general}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "جاري الحفظ..." : "حفظ"}
        </button>
      </form>
    </div>
  );
}