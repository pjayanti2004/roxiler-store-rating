const {
  parsePositiveInt,
  parsePagination,
  parseSort,
  normalizeOptionalFilter,
} = require('./adminValidators');

const USER_STORE_SORT_FIELDS = {
  id: 's.id',
  name: 's.name',
  address: 's.address',
  averageRating: 'averageRating',
  rating: 'averageRating',
  userRating: 'userRating',
  created_at: 's.created_at',
  createdAt: 's.created_at',
};

function validateUserListStoresQuery(query = {}) {
  const errors = [];
  const filters = {
    name: normalizeOptionalFilter(query.name),
    address: normalizeOptionalFilter(query.address),
    search: normalizeOptionalFilter(query.search),
  };

  const pagination = parsePagination(query, errors);
  const sort = parseSort(query, USER_STORE_SORT_FIELDS, 'name', 'ASC', errors);

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      filters,
      pagination,
      sort,
    },
  };
}

function validateSubmitRating(storeIdParam, body = {}) {
  const errors = [];

  const storeId = parsePositiveInt(storeIdParam);
  if (storeId === null) {
    errors.push('Store ID must be a positive integer');
  }

  const { rating } = body;
  if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push('Rating must be an integer between 1 and 5');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      storeId,
      rating,
    },
  };
}

module.exports = {
  validateUserListStoresQuery,
  validateSubmitRating,
};
