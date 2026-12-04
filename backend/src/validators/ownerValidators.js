const {
  parsePositiveInt,
  parsePagination,
} = require('./adminValidators');

function validateStoreRatingsRequest(storeIdParam, query = {}) {
  const errors = [];

  const storeId = parsePositiveInt(storeIdParam);
  if (storeId === null) {
    errors.push('Store ID must be a positive integer');
  }

  const pagination = parsePagination(query, errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      storeId,
      pagination,
    },
  };
}

module.exports = {
  validateStoreRatingsRequest,
};
