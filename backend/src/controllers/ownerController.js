const { validateStoreRatingsRequest } = require('../validators/ownerValidators');
const ownerService = require('../services/ownerService');

async function getDashboard(req, res, next) {
  try {
    const result = await ownerService.getOwnerDashboard(req.user.id);
    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

async function getStoreRatings(req, res, next) {
  try {
    const validation = validateStoreRatingsRequest(req.params.storeId, req.query);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await ownerService.getStoreRatingsForOwner({
      ownerId: req.user.id,
      storeId: validation.data.storeId,
      pagination: validation.data.pagination,
    });

    return res.status(200).json(result);
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getDashboard,
  getStoreRatings,
};
