const {
  validateRegister,
  validateLogin,
  validateChangePassword,
} = require('../validators/authValidators');
const {
  registerUser,
  loginUser,
  changeUserPassword,
} = require('../services/authService');

async function register(req, res, next) {
  try {
    const validation = validateRegister(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await registerUser(validation.data);
    return res.status(201).json({
      message: 'User registered successfully',
      user: result.user,
      token: result.token,
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const validation = validateLogin(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await loginUser(validation.data);
    return res.status(200).json({
      message: 'Login successful',
      user: result.user,
      token: result.token,
    });
  } catch (err) {
    return next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const validation = validateChangePassword(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    await changeUserPassword({
      userId: req.user.id,
      currentPassword: validation.data.currentPassword,
      newPassword: validation.data.newPassword,
    });

    return res.status(200).json({
      message: 'Password updated successfully',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
  login,
  changePassword,
};
