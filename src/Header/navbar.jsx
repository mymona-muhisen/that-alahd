import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../Login/AuthStatus";
import { useState, useRef, useEffect } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const { authState, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const user = authState.user;

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const closeDropdown = () => {
    setDropdownOpen(false);
  };

  // إغلاق القائمة عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getRoleArabic = (role) => {
    switch (role) {
      case "admin": return "مدير النظام";
      case "lawyer": return "محامي";
      case "user": return "مستخدم";
      default: return "مستخدم";
    }
  };

  const getInitial = () => {
    const name = user?.full_name || user?.fullName || "مستخدم";
    return name.charAt(0);
  };

  return (
    <nav className="navbar">
      {/* ===== Logo ===== */}
      <div className="navbar-left">
        <Link to="/" className="navbar-logo">
          <img
            src="/favIcon.png"
            alt="ذات العهد"
            className="brand-logo"
          />
          <span className="brand-name">ذات العهد</span>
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
              <span className="user-name">
                {user?.full_name || user?.fullName || "مستخدم"}
              </span>
              <span className="user-role">
                {getRoleArabic(user?.role)}
              </span>
            </div>
            <i className={`fas fa-chevron-down user-dropdown-icon ${dropdownOpen ? 'rotate-180' : ''}`}></i>
          </button>

          {dropdownOpen && (
            <div className="user-dropdown">
              <div className="dropdown-header">
                <div className="dropdown-avatar">{getInitial()}</div>
                <div className="dropdown-user-info">
                  <div className="dropdown-name">
                    {user?.full_name || user?.fullName || "مستخدم"}
                  </div>
                  <div className="dropdown-email">
                    {user?.email || "البريد الإلكتروني غير متوفر"}
                  </div>
                  <div className="dropdown-role-badge">
                    {getRoleArabic(user?.role)}
                  </div>
                </div>
              </div>

              <div className="dropdown-divider"></div>

              <Link to="/profile" className="dropdown-item" onClick={closeDropdown}>
                <i className="fas fa-user-circle"></i>
                <span>الملف الشخصي</span>
              </Link>

              <Link to="/settings" className="dropdown-item" onClick={closeDropdown}>
                <i className="fas fa-cog"></i>
                <span>الإعدادات</span>
              </Link>

              <Link to="/my-contracts" className="dropdown-item" onClick={closeDropdown}>
                <i className="fas fa-file-contract"></i>
                <span>عقودي</span>
              </Link>

              <div className="dropdown-divider"></div>

              <button className="dropdown-item logout-item" onClick={handleLogout}>
                <i className="fas fa-sign-out-alt"></i>
                <span>تسجيل الخروج</span>
              </button>
            </div>
          )}
        </div>

        <button onClick={handleLogout} className="logout-btn">
          <i className="fas fa-sign-out-alt"></i>
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </nav>
  );
}