const { validateUserListStoresQuery } = require('../validators/storeValidators');
const storeService = require('../services/storeService');

async function listStores(req, res, next) {
  try {
    const validation = validateUserListStoresQuery(req.query);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await storeService.listStoresForUser({
      userId: req.user.id,
      ...validation.data,
    });

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listStores,
};
