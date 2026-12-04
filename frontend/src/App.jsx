import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { getDashboardPathByRole, useAuth } from './context/AuthContext';
import AdminDashboardPage from './pages/AdminDashboardPage';
import ChangePasswordPage from './pages/ChangePasswordPage';
import LoginPage from './pages/LoginPage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import SignupPage from './pages/SignupPage';
import UserDashboardPage from './pages/UserDashboardPage';

function FallbackRedirect() {
  const { isAuthenticated, role } = useAuth();
  const target = isAuthenticated ? getDashboardPathByRole(role) : '/login';
  return <Navigate to={target} replace />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
        <Route path="/user" element={<UserDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['STORE_OWNER']} />}>
        <Route path="/owner" element={<OwnerDashboardPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'USER', 'STORE_OWNER']} />}>
        <Route path="/change-password" element={<ChangePasswordPage />} />
      </Route>

      <Route path="*" element={<FallbackRedirect />} />
    </Routes>
  );
}

export default App;
