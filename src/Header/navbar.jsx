import { useState,useEffect,useRef } from "react";
import { Link, useNavigate, useLocation} from "react-router-dom";

const Navbar = ({ onLogout }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logo = "favIcon.png";
  
  const [showUserList, setShowUserList] = useState(false);
  const dropdownRef = useRef(null); 

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  const getUserName = () => {
    return localStorage.getItem("userName") || "مستخدم";
  };

  const getUserType = () => {
    const type = localStorage.getItem("userType");
    return type === "client" ? "طالب خدمة" : "مقدم خدمة";
  };
  const toggleUserList = () => {
    setShowUserList(!showUserList);
  };
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowUserList(false);
      }
    };

    if (showUserList) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showUserList]);
  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <Link to="/" className="brand-link">
            <img 
              src={logo} 
              alt="شعار ذات العهد" 
              className="brand-logo"
            />
            <span className="brand-text">
              ذات العهد
            </span>
          </Link>
        </div>

        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
          >
            <i className="fas fa-home"></i>
          </Link>
          
          <Link
            to="/createContract"
            className={`nav-link ${location.pathname === "/createContract" ? "active" : ""}`}
          >
            <i className="fas fa-edit"></i>
          </Link>
          
          <Link
            to="/checkout"
            className={`nav-link ${location.pathname === "/checkout" ? "active" : ""}`}
          >
            <i className="fas fa-credit-card"></i>
          </Link>
          
          <Link 
            to="#" 
            className="nav-link settings-link"
            onClick={(e) => {
              e.preventDefault();
              alert('قائمة الإعدادات قريباً!');
            }}
          >
            <i className="fas fa-cog"></i>
          </Link>
        </div>

        <div className="nav-user">
          <div 
            className="user-profile-container"
            ref={dropdownRef} 
          >
            <button 
              className="user-info-btn"
              onClick={toggleUserList}
              aria-expanded={showUserList}
              aria-label="قائمة المستخدم"
            >
              <div className="user-info">
                <div className="user-avatar">
                  {getUserName().charAt(0).toUpperCase()}
                </div>
                <div className="user-details">
                  <div className="user-name">{getUserName()}</div>
                  <div className="user-role">{getUserType()}</div>
                </div>
                <i className={`fas fa-chevron-${showUserList ? "up" : "down"}`}></i>
              </div>
            </button>

            {showUserList && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    {getUserName().charAt(0).toUpperCase()}
                  </div>
                  <div className="dropdown-user-info">
                    <div className="dropdown-name">{getUserName()}</div>
                    <div className="dropdown-email">
                      {localStorage.getItem("userEmail") || "بريد إلكتروني"}
                    </div>
                    <div className="dropdown-role-badge">{getUserType()}</div>
                  </div>
                </div>

                <div className="dropdown-divider"></div>

                <Link 
                  to="/profile" 
                  className="dropdown-item"
                  onClick={() => setShowUserList(false)}
                >
                  <i className="fas fa-user"></i>
                  <span>الملف الشخصي</span>
                </Link>

                <Link 
                  to="/my-contracts" 
                  className="dropdown-item"
                  onClick={() => setShowUserList(false)}
                >
                  <i className="fas fa-file-contract"></i>
                  <span>عقودي</span>
                </Link>

                <Link 
                  to="/settings" 
                  className="dropdown-item"
                  onClick={() => setShowUserList(false)}
                >
                  <i className="fas fa-cog"></i>
                  <span>الإعدادات</span>
                </Link>

                <div className="dropdown-divider"></div>

                <button 
                  className="dropdown-item logout-item"
                  onClick={handleLogoutClick}
                >
                  <i className="fas fa-sign-out-alt"></i>
                  <span>تسجيل خروج</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;