import { NavLink, useNavigate } from 'react-router-dom';
import { getDashboardPathByRole, useAuth } from '../context/AuthContext';

const ROLE_LABELS = {
  ADMIN: 'Admin',
  USER: 'User',
  STORE_OWNER: 'Store Owner',
};

const ROLE_LINK_LABELS = {
  ADMIN: 'Admin Dashboard',
  USER: 'Stores',
  STORE_OWNER: 'Owner Dashboard',
};

function Navbar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return null;
  }

  const dashboardPath = getDashboardPathByRole(role);

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-left">
          <NavLink to={dashboardPath} className="navbar-brand">
            Store Rating
          </NavLink>
          <nav className="navbar-links" aria-label="Main navigation">
            <NavLink
              to={dashboardPath}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              {ROLE_LINK_LABELS[role] || 'Dashboard'}
            </NavLink>
            <NavLink
              to="/change-password"
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              Change Password
            </NavLink>
          </nav>
        </div>

        <div className="navbar-right">
          <div className="navbar-user">
            <span className="user-name">{user.name}</span>
            <span className="role-badge">{ROLE_LABELS[role] || role}</span>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
