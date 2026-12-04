import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getDashboardPathByRole, useAuth } from '../context/AuthContext';
import Navbar from './Navbar';

function ProtectedRoute({ allowedRoles, children }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (Array.isArray(allowedRoles) && !allowedRoles.includes(role)) {
    return <Navigate to={getDashboardPathByRole(role)} replace />;
  }

  return (
    <>
      <Navbar />
      {children || <Outlet />}
    </>
  );
}

export default ProtectedRoute;
