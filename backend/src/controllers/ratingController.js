const { validateSubmitRating } = require('../validators/storeValidators');
const ratingService = require('../services/ratingService');

async function submitRating(req, res, next) {
  try {
    const validation = validateSubmitRating(req.params.storeId, req.body);
    if (!validation.valid) {
      return res.status(400).json({
        message: validation.errors[0],
        errors: validation.errors,
      });
    }

    const result = await ratingService.upsertUserRating({
      userId: req.user.id,
      storeId: validation.data.storeId,
      rating: validation.data.rating,
    });

    return res.status(result.created ? 201 : 200).json({
      message: result.created ? 'Rating submitted successfully' : 'Rating updated successfully',
      rating: result.rating,
      storeSummary: result.storeSummary,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitRating,
};
