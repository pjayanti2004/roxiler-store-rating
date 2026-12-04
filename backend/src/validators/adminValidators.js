const {
  validateName,
  validateEmail,
  validateAddress,
  validatePassword,
} = require('./authValidators');

const ALLOWED_USER_ROLES = ['USER', 'ADMIN', 'STORE_OWNER'];

const USER_SORT_FIELDS = {
  id: 'id',
  name: 'name',
  email: 'email',
  address: 'address',
  role: 'role',
  created_at: 'created_at',
  createdAt: 'created_at',
};

const STORE_SORT_FIELDS = {
  id: 's.id',
  name: 's.name',
  email: 's.email',
  address: 's.address',
  averageRating: 'averageRating',
  rating: 'averageRating',
  created_at: 's.created_at',
  createdAt: 's.created_at',
};

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      return null;
    }
    const num = Number(trimmed);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }

  return null;
}

function parsePagination(query = {}, errors) {
  let page = DEFAULT_PAGE;
  let limit = DEFAULT_LIMIT;

  if (query.page !== undefined && query.page !== '') {
    const parsedPage = parsePositiveInt(query.page);
    if (parsedPage === null) {
      errors.push('page must be a positive integer');
    } else {
      page = parsedPage;
    }
  }

  if (query.limit !== undefined && query.limit !== '') {
    const parsedLimit = parsePositiveInt(query.limit);
    if (parsedLimit === null) {
      errors.push('limit must be a positive integer');
    } else {
      limit = Math.min(parsedLimit, MAX_LIMIT);
    }
  }

  return {
    page,
    limit,
    offset: (page - 1) * limit,
  };
}

function parseSort(query = {}, allowedFields, defaultField, defaultOrder, errors) {
  let sortColumn = allowedFields[defaultField];
  let sortDirection = defaultOrder;

  if (query.sortBy !== undefined && query.sortBy !== '') {
    const key = String(query.sortBy).trim();
    if (!Object.prototype.hasOwnProperty.call(allowedFields, key)) {
      errors.push(`Invalid sortBy field. Allowed: ${Object.keys(allowedFields).join(', ')}`);
    } else {
      sortColumn = allowedFields[key];
    }
  }

  if (query.sortOrder !== undefined && query.sortOrder !== '') {
    const dir = String(query.sortOrder).trim().toUpperCase();
    if (dir !== 'ASC' && dir !== 'DESC') {
      errors.push('sortOrder must be ASC or DESC');
    } else {
      sortDirection = dir;
    }
  }

  return { sortColumn, sortDirection };
}

function normalizeOptionalFilter(value) {
  if (typeof value !== 'string') {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateAdminCreateUser(body = {}) {
  const errors = [];

  const nameError = validateName(body.name);
  if (nameError) errors.push(nameError);

  const emailError = validateEmail(body.email);
  if (emailError) errors.push(emailError);

  const addressError = validateAddress(body.address);
  if (addressError) errors.push(addressError);

  const passwordError = validatePassword(body.password, 'Password');
  if (passwordError) errors.push(passwordError);

  const role = typeof body.role === 'string' ? body.role.trim().toUpperCase() : '';
  if (!ALLOWED_USER_ROLES.includes(role)) {
    errors.push('Role must be USER, ADMIN, or STORE_OWNER');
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
      role,
    },
  };
}

function validateListUsersQuery(query = {}) {
  const errors = [];
  const filters = {
    name: normalizeOptionalFilter(query.name),
    email: normalizeOptionalFilter(query.email),
    address: normalizeOptionalFilter(query.address),
  };

  if (query.role !== undefined && String(query.role).trim() !== '') {
    const role = String(query.role).trim().toUpperCase();
    if (!ALLOWED_USER_ROLES.includes(role)) {
      errors.push('Invalid role filter. Allowed: ADMIN, USER, STORE_OWNER');
    } else {
      filters.role = role;
    }
  }

  const pagination = parsePagination(query, errors);
  const sort = parseSort(query, USER_SORT_FIELDS, 'created_at', 'DESC', errors);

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

function validateUserIdParam(idParam) {
  const id = parsePositiveInt(idParam);
  if (id === null) {
    return { valid: false, errors: ['User ID must be a positive integer'] };
  }
  return { valid: true, id };
}

function validateAdminCreateStore(body = {}) {
  const errors = [];

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length === 0) {
    errors.push('Store name is required');
  } else if (name.length > 255) {
    errors.push('Store name must be at most 255 characters');
  }

  const emailError = validateEmail(body.email);
  if (emailError) errors.push(emailError);

  const addressError = validateAddress(body.address);
  if (addressError) errors.push(addressError);

  const ownerId = parsePositiveInt(body.owner_id);
  if (ownerId === null) {
    errors.push('owner_id must be a positive integer');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    data: {
      name,
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      owner_id: ownerId,
    },
  };
}

function validateListStoresQuery(query = {}) {
  const errors = [];
  const filters = {
    name: normalizeOptionalFilter(query.name),
    email: normalizeOptionalFilter(query.email),
    address: normalizeOptionalFilter(query.address),
  };

  const pagination = parsePagination(query, errors);
  const sort = parseSort(query, STORE_SORT_FIELDS, 'created_at', 'DESC', errors);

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

module.exports = {
  parsePositiveInt,
  parsePagination,
  parseSort,
  normalizeOptionalFilter,
  validateAdminCreateUser,
  validateListUsersQuery,
  validateUserIdParam,
  validateAdminCreateStore,
  validateListStoresQuery,
};
