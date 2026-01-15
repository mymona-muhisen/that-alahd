import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../api/AuthStatus";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const { authState, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const user = authState?.user || null;


const isAdmin = Boolean(
  user?.is_staff === true || 
  user?.is_superuser === true || 
  user?.is_admin === true
);


console.log("=== تحقق من صلاحيات الأدمن ===");
console.log("المستخدم:", user?.full_name);
console.log("is_staff:", user?.is_staff, "(نوع:", typeof user?.is_staff, ")");
console.log("is_superuser:", user?.is_superuser, "(نوع:", typeof user?.is_superuser, ")");
console.log("هل هو أدمن؟", isAdmin);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };
const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const closeDropdown = () => {
    setDropdownOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!dropdownRef.current) return;

      if (!dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    document.addEventListener("touchstart", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

const getRoleArabic = () => {
  if (isAdmin) return "مدير النظام ";
  if (user?.user_type === "lawyer") return "محامي ";
  if (user?.user_type === "employee") return "موظف قضائي ";
  if (user?.user_type === "citizen") return "مواطن ";
  return "مستخدم";
};

  const getInitial = () => {
    const name = user?.full_name || "مستخدم";
    return name.charAt(0);
  };
  // بعد const user = authState.user;
  console.log("=== بيانات المستخدم في النافبار ===");
  console.log("المستخدم كامل:", user);
  console.log("is_staff:", user?.is_staff, "نوع:", typeof user?.is_staff);
  console.log(
    "is_superuser:",
    user?.is_superuser,
    "نوع:",
    typeof user?.is_superuser
  );
  console.log("user_type:", user?.user_type);
  console.log("هل هو أدمن؟", isAdmin);
  return (
    <nav className="navbar">
      {/* ===== Logo ===== */}
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          <img src="/favIcon.png" alt="ذات العهد" className="brand-logo" />
          <span className="brand-name" >
            ذات العهد
          </span>
        </Link>
      </div>

      {/* ===== Links ===== */}
      <div className="navbar-center">
        <Link to="/" className="nav-link">
          <i className="fas fa-home"></i>
        </Link>

        <Link to="/createContract" className="nav-link">
          <i className="fas fa-file-contract"></i>
        </Link>

        <Link to="/profile" className="nav-link">
          <i className="fas fa-user"></i>
        </Link>
      </div>

      {/* ===== User Menu with Dropdown ===== */}
      <div className="navbar-right">
        <div className="user-section" ref={dropdownRef}>
          <button className="user-info-btn" onClick={toggleDropdown}>
            <div className="user-avatar">{getInitial()}</div>
            <div className="user-details">
              <span className="user-name">{user?.full_name || "مستخدم"}</span>
              <span className="user-role">{getRoleArabic()}</span>
            </div>
            <i
              className={`fas fa-chevron-down user-dropdown-icon ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            ></i>
          </button>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <div className="dropdown-avatar">{getInitial()}</div>
                <div className="dropdown-user-info">
                  <div className="dropdown-name">
                    {user?.full_name || "مستخدم"}
                  </div>
                  <div className="dropdown-email">
                    {user?.email || "البريد الإلكتروني غير متوفر"}
                  </div>
                  <div className="dropdown-role-badge">
                    {getRoleArabic()}
                    {isAdmin && " ⚙️"}
                  </div>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <Link
                to="/profile"
                className="dropdown-item"
                onClick={closeDropdown}
              >
                <i className="fas fa-user-circle"></i>
                <span>الملف الشخصي</span>
              </Link>

              <Link
                to="/settings"
                className="dropdown-item"
                onClick={closeDropdown}
              >
                <i className="fas fa-cog"></i>
                <span>الإعدادات</span>
              </Link>

              <Link
                to="/my-contracts"
                className="dropdown-item"
                onClick={closeDropdown}
              >
                <i className="fas fa-file-contract"></i>
                <span>عقودي</span>
              </Link>

              {isAdmin && (
                <>
                  <div className="dropdown-divider"></div>
                  <Link
                    to="/admin-dashboard"
                    className="dropdown-item admin-item"
                    onClick={closeDropdown}
                  >
                    <i className="fas fa-tachometer-alt"></i>
                    <span>لوحة تحكم المدير</span>
                    <span className="admin-badge">ADMIN</span>
                  </Link>
                </>
              )}

              <div className="dropdown-divider"></div>

              <button
                className="dropdown-item logout-item"
                onClick={handleLogout}
              >
                <i className="fas fa-sign-out-alt"></i>
                <span>تسجيل الخروج</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
