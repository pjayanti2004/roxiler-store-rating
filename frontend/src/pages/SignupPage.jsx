import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { getDashboardPathByRole, useAuth } from '../context/AuthContext';
import {
  getApiErrorMessage,
  validateAddress,
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validation';

function SignupPage() {
  const { isAuthenticated, role, register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={getDashboardPathByRole(role)} replace />;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) {
      setApiError('');
    }
  }

  function validateForm() {
    const errors = {};
    const nameError = validateName(formData.name);
    if (nameError) errors.name = nameError;

    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;

    const addressError = validateAddress(formData.address);
    if (addressError) errors.address = addressError;

    const passwordError = validatePassword(formData.password, 'Password');
    if (passwordError) errors.password = passwordError;

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const data = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        password: formData.password,
      });
      navigate(getDashboardPathByRole(data.user.role), { replace: true });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Unable to create account'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container page-center">
      <section className="card auth-card">
        <div className="auth-header">
          <h1>Create Account</h1>
          <p className="muted">Register as a normal user to browse and rate stores</p>
        </div>

        {apiError && (
          <div className="alert alert-error" role="alert">
            {apiError}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="signup-name">Full Name</label>
            <input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              className={fieldErrors.name ? 'input-error' : ''}
              placeholder="Enter 20 to 60 characters"
            />
            {fieldErrors.name ? (
              <p className="field-error">{fieldErrors.name}</p>
            ) : (
              <p className="field-hint">Must be 20–60 characters</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-email">Email</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              className={fieldErrors.email ? 'input-error' : ''}
              placeholder="you@example.com"
            />
            {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-address">Address</label>
            <textarea
              id="signup-address"
              name="address"
              rows={3}
              autoComplete="street-address"
              value={formData.address}
              onChange={handleChange}
              className={fieldErrors.address ? 'input-error' : ''}
              placeholder="Enter your address (max 400 characters)"
            />
            {fieldErrors.address && <p className="field-error">{fieldErrors.address}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={formData.password}
              onChange={handleChange}
              className={fieldErrors.password ? 'input-error' : ''}
              placeholder="Create a strong password"
            />
            {fieldErrors.password ? (
              <p className="field-error">{fieldErrors.password}</p>
            ) : (
              <p className="field-hint">
                8–16 characters, including at least one uppercase letter and one special character
              </p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </section>
    </main>
  );
}

export default SignupPage;
