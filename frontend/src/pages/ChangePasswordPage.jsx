import { useState } from 'react';
import axiosClient from '../api/axiosClient';
import { getApiErrorMessage, validatePassword } from '../utils/validation';

function ChangePasswordPage() {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (apiError) setApiError('');
    if (successMessage) setSuccessMessage('');
  }

  function validateForm() {
    const errors = {};

    if (!formData.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }

    const newPasswordError = validatePassword(formData.newPassword, 'New password');
    if (newPasswordError) {
      errors.newPassword = newPasswordError;
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password';
    } else if (formData.confirmPassword !== formData.newPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError('');
    setSuccessMessage('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await axiosClient.post('/auth/change-password', {
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword,
      });
      setSuccessMessage(response.data?.message || 'Password updated successfully');
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setApiError(getApiErrorMessage(err, 'Unable to update password'));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container">
      <section className="card auth-card" style={{ margin: '1rem auto' }}>
        <div className="auth-header">
          <h1>Change Password</h1>
          <p className="muted">Update the password for your account</p>
        </div>

        {apiError && (
          <div className="alert alert-error" role="alert">
            {apiError}
          </div>
        )}

        {successMessage && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="current-password">Current Password</label>
            <input
              id="current-password"
              name="currentPassword"
              type="password"
              autoComplete="current-password"
              value={formData.currentPassword}
              onChange={handleChange}
              className={fieldErrors.currentPassword ? 'input-error' : ''}
              placeholder="Enter current password"
            />
            {fieldErrors.currentPassword && (
              <p className="field-error">{fieldErrors.currentPassword}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="new-password">New Password</label>
            <input
              id="new-password"
              name="newPassword"
              type="password"
              autoComplete="new-password"
              value={formData.newPassword}
              onChange={handleChange}
              className={fieldErrors.newPassword ? 'input-error' : ''}
              placeholder="Enter new password"
            />
            {fieldErrors.newPassword ? (
              <p className="field-error">{fieldErrors.newPassword}</p>
            ) : (
              <p className="field-hint">
                8–16 characters, including at least one uppercase letter and one special character
              </p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">Confirm New Password</label>
            <input
              id="confirm-password"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={formData.confirmPassword}
              onChange={handleChange}
              className={fieldErrors.confirmPassword ? 'input-error' : ''}
              placeholder="Re-enter new password"
            />
            {fieldErrors.confirmPassword && (
              <p className="field-error">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>
    </main>
  );
}

export default ChangePasswordPage;
