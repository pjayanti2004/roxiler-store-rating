const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPERCASE_REGEX = /[A-Z]/;
const SPECIAL_CHAR_REGEX = /[^A-Za-z0-9\s]/;

function validatePassword(password, fieldName = 'password') {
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

function validateEmail(email) {
  if (typeof email !== 'string' || email.trim().length === 0) {
    return 'Email is required';
  }
  const normalized = email.trim().toLowerCase();
  if (normalized.length > 255 || !EMAIL_REGEX.test(normalized)) {
    return 'Please provide a valid email address';
  }
  return null;
}

function validateName(name) {
  const normalized = typeof name === 'string' ? name.trim() : '';
  if (normalized.length < 20 || normalized.length > 60) {
    return 'Name must be between 20 and 60 characters';
  }
  return null;
}

function validateAddress(address) {
  const normalized = typeof address === 'string' ? address.trim() : '';
  if (normalized.length === 0) {
    return 'Address is required';
  }
  if (normalized.length > 400) {
    return 'Address must be at most 400 characters';
  }
  return null;
}

function validateRegister(body = {}) {
  const errors = [];

  const nameError = validateName(body.name);
  if (nameError) {
    errors.push(nameError);
  }

  const emailError = validateEmail(body.email);
  if (emailError) {
    errors.push(emailError);
  }

  const addressError = validateAddress(body.address);
  if (addressError) {
    errors.push(addressError);
  }

  const passwordError = validatePassword(body.password, 'Password');
  if (passwordError) {
    errors.push(passwordError);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      password: body.password,
    },
  };
}

function validateLogin(body = {}) {
  const errors = [];

  const emailError = validateEmail(body.email);
  if (emailError) {
    errors.push(emailError);
  }

  if (typeof body.password !== 'string' || body.password.length === 0) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      email: body.email.trim().toLowerCase(),
      password: body.password,
    },
  };
}

function validateChangePassword(body = {}) {
  const errors = [];

  if (typeof body.currentPassword !== 'string' || body.currentPassword.length === 0) {
    errors.push('Current password is required');
  }

  const newPasswordError = validatePassword(body.newPassword, 'New password');
  if (newPasswordError) {
    errors.push(newPasswordError);
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    },
  };
}

module.exports = {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
  validateRegister,
  validateLogin,
  validateChangePassword,
};
