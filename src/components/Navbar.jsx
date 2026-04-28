import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { useAuth } from '../hooks/useAuth';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-icon">⬡</span>
        <span className="brand-text">ProductHub</span>
      </div>
      <div className="navbar-links">
        <Link to="/products" className={`nav-link ${isActive('/products') ? 'active' : ''}`}>Products</Link>
        <Link to="/manage" className={`nav-link ${isActive('/manage') ? 'active' : ''}`}>Manage</Link>
      </div>
      <div className="navbar-user">
        <span className="user-badge">{user?.firstName?.[0]}{user?.lastName?.[0]}</span>
        <span className="user-name">{user?.firstName} {user?.lastName}</span>
        <button className="logout-btn" onClick={handleLogout}>Sign Out</button>
      </div>
    </nav>
  );
};

export default Navbar;
