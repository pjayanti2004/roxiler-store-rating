const {
  validateAdminCreateUser,
  validateListUsersQuery,
  validateUserIdParam,
  validateAdminCreateStore,
  validateListStoresQuery,
} = require('../validators/adminValidators');
const adminService = require('../services/adminService');

function sendValidationError(res, errors) {
  return res.status(400).json({
    message: errors[0],
    errors,
  });
}

async function getDashboard(req, res, next) {
  try {
    const stats = await adminService.getDashboardStats();
    return res.status(200).json(stats);
  } catch (err) {
    return next(err);
  }
}

async function listUsers(req, res, next) {
  try {
    const validation = validateListUsersQuery(req.query);
    if (!validation.valid) {
      return sendValidationError(res, validation.errors);
    }

    const result = await adminService.listUsers(validation.data);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getUserById(req, res, next) {
  try {
    const validation = validateUserIdParam(req.params.id);
    if (!validation.valid) {
      return sendValidationError(res, validation.errors);
    }

    const user = await adminService.getUserById(validation.id);
    return res.status(200).json({ user });
  } catch (err) {
    return next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const validation = validateAdminCreateUser(req.body);
    if (!validation.valid) {
      return sendValidationError(res, validation.errors);
    }

    const user = await adminService.createUser(validation.data);
    return res.status(201).json({
      message: 'User created successfully',
      user,
    });
  } catch (err) {
    return next(err);
  }
}

async function listStores(req, res, next) {
  try {
    const validation = validateListStoresQuery(req.query);
    if (!validation.valid) {
      return sendValidationError(res, validation.errors);
    }

    const result = await adminService.listStores(validation.data);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function createStore(req, res, next) {
  try {
    const validation = validateAdminCreateStore(req.body);
    if (!validation.valid) {
      return sendValidationError(res, validation.errors);
    }

    const store = await adminService.createStore(validation.data);
    return res.status(201).json({
      message: 'Store created successfully',
      store,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  listUsers,
  getUserById,
  createUser,
  listStores,
  createStore,
};
