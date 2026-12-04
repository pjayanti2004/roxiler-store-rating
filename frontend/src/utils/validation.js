const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9\s]/;

export function validateName(name) {
  const normalized = typeof name === 'string' ? name.trim() : '';
  if (normalized.length < 20 || normalized.length > 60) {
    return 'Name must be between 20 and 60 characters';
  }
  return null;
}

export function validateEmail(email) {
  const normalized = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (normalized.length === 0) {
    return 'Email is required';
  }
  if (normalized.length > 255 || !EMAIL_REGEX.test(normalized)) {
    return 'Please provide a valid email address';
  }
  return null;
}

export function validateAddress(address) {
  const normalized = typeof address === 'string' ? address.trim() : '';
  if (normalized.length === 0) {
    return 'Address is required';
  }
  if (normalized.length > 400) {
    return 'Address must be at most 400 characters';
  }
  return null;
}

export function validatePassword(password, fieldName = 'Password') {
  if (typeof password !== 'string' || password.length === 0) {
    return `${fieldName} is required`;
  }
  if (password.length < 8 || password.length > 16) {
    return `${fieldName} must be between 8 and 16 characters`;
  }
  if (!UPPERCASE_REGEX.test(password)) {
    return `${fieldName} must contain at least one uppercase letter`;
  }
  if (!SPECIAL_CHAR_REGEX.test(password)) {
    return `${fieldName} must contain at least one special character`;
  }
  return null;
}

export function validateStoreName(name) {
  const normalized = typeof name === 'string' ? name.trim() : '';
  if (normalized.length === 0) {
    return 'Store name is required';
  }
  if (normalized.length > 255) {
    return 'Store name must be at most 255 characters';
  }
  return null;
}

export function validatePositiveInt(value, fieldLabel = 'ID') {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    return `${fieldLabel} must be a positive integer`;
  }
  return null;
}

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || fallback;
}
