import { Link, useNavigate,useLocation } from "react-router-dom";

const Navbar = ({ isAuthenticated, setIsAuthenticated }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const logo = "favIcon.png";
  
const handleLogout = () => {
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('userEmail');
  setIsAuthenticated(false);
  navigate('/login');
};
  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <Link 
            to="/" 
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none'
            }}
          >
            <img 
              src={logo} 
              alt="شعار ذات العهد" 
              style={{
                width: '30px',
                height: '30px',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)'
              }}
            />
            <span style={{
              fontFamily: "'Almarai', sans-serif",
              fontWeight: 800,
              fontSize: '1.4rem',
              color: 'white',
              lineHeight: '1',
              margin: 0
            }}>
              ذات العهد
            </span>
          </Link>
        </div>
        <div className="nav-links">
          <Link to="/" className={location.pathname === "/" ? "active" : ""}>
            <i className="fas fa-home"></i> 
          </Link>
          
          <Link
            to="/createContract"
            className={location.pathname === "/createContract" ? "active" : ""}
          >
            <i className="fas fa-edit"></i> 
          </Link>
          
          <Link
            to="/checkout"
            className={location.pathname === "/checkout" ? "active" : ""}
          >
            <i className="fas fa-credit-card"></i> 
          </Link>
          
          <Link to="#" className="nav-dropdown">
            <i className="fas fa-cog"></i> 
          </Link>
        </div>

        <div className="nav-user">
          {isAuthenticated ? (
            <>
              <div className="user-info">
                <i className="fas fa-user-circle"></i>
              </div>
            </>
          ) : (
            <Link to="/login" className="btn btn--sm btn--secondary">
              <i className="fas fa-sign-in-alt"></i> 
              <span>تسجيل الدخول</span>
            </Link>

          )}
                      <button onClick={handleLogout} className="logout-btn">
          <i className="fas fa-sign-out-alt"></i> تسجيل الخروج
        </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;