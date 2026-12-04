const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const {
  SALT_ROUNDS,
  createHttpError,
  formatUser,
} = require('./authService');

function escapeLike(value) {
  return value.replace(/[!%_]/g, '!$&');
}

function buildLikeAndExactFilters(filters, fieldMap) {
  const conditions = [];
  const params = [];

  for (const [key, config] of Object.entries(fieldMap)) {
    const value = filters[key];
    if (value === undefined) continue;

    if (config.type === 'like') {
      conditions.push(`${config.column} LIKE ? ESCAPE '!'`);
      params.push(`%${escapeLike(value)}%`);
    } else if (config.type === 'exact') {
      conditions.push(`${config.column} = ?`);
      params.push(value);
    }
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

async function getDashboardStats() {
  const [rows] = await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM users) AS totalUsers,
      (SELECT COUNT(*) FROM stores) AS totalStores,
      (SELECT COUNT(*) FROM ratings) AS totalRatings
  `);

  const stats = rows[0] || { totalUsers: 0, totalStores: 0, totalRatings: 0 };
  return {
    totalUsers: Number(stats.totalUsers),
    totalStores: Number(stats.totalStores),
    totalRatings: Number(stats.totalRatings),
  };
}

async function listUsers({ filters, pagination, sort }) {
  const { whereClause, params } = buildLikeAndExactFilters(filters, {
    name: { type: 'like', column: 'name' },
    email: { type: 'like', column: 'email' },
    address: { type: 'like', column: 'address' },
    role: { type: 'exact', column: 'role' },
  });

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM users ${whereClause}`,
    params
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT id, name, email, address, role, created_at, updated_at
     FROM users
     ${whereClause}
     ORDER BY ${sort.sortColumn} ${sort.sortDirection}
     LIMIT ? OFFSET ?`,
    [...params, pagination.limit, pagination.offset]
  );

  return {
    users: rows,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

async function getUserById(userId) {
  const [rows] = await pool.query(
    `SELECT id, name, email, address, role, created_at, updated_at
     FROM users
     WHERE id = ?
     LIMIT 1`,
    [userId]
  );

  if (rows.length === 0) {
    throw createHttpError(404, 'User not found');
  }

  const user = rows[0];

  if (user.role === 'STORE_OWNER') {
    const [storeRows] = await pool.query(
      `SELECT
         s.id,
         s.name,
         s.email,
         s.address,
         s.owner_id,
         ROUND(AVG(r.rating), 2) AS averageRating,
         COUNT(r.id) AS totalRatings
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = ?
       GROUP BY s.id, s.name, s.email, s.address, s.owner_id
       ORDER BY s.id ASC`,
      [user.id]
    );

    user.stores = storeRows.map((store) => ({
      id: store.id,
      name: store.name,
      email: store.email,
      address: store.address,
      owner_id: store.owner_id,
      averageRating: store.averageRating !== null ? Number(store.averageRating) : null,
      totalRatings: Number(store.totalRatings),
    }));
  }

  return user;
}

async function createUser({ name, email, address, password, role }) {
  const [existing] = await pool.query(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (existing.length > 0) {
    throw createHttpError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, passwordHash, address, role]
    );

    return formatUser({
      id: result.insertId,
      name,
      email,
      address,
      role,
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'Email is already registered');
    }
    throw err;
  }
}

async function listStores({ filters, pagination, sort }) {
  const { whereClause, params } = buildLikeAndExactFilters(filters, {
    name: { type: 'like', column: 's.name' },
    email: { type: 'like', column: 's.email' },
    address: { type: 'like', column: 's.address' },
  });

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM stores s ${whereClause}`,
    params
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT
       s.id,
       s.name,
       s.email,
       s.address,
       s.owner_id,
       ROUND(AVG(r.rating), 2) AS averageRating,
       COUNT(r.id) AS totalRatings,
       s.created_at,
       s.updated_at
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     ${whereClause}
     GROUP BY s.id, s.name, s.email, s.address, s.owner_id, s.created_at, s.updated_at
     ORDER BY ${sort.sortColumn} ${sort.sortDirection}
     LIMIT ? OFFSET ?`,
    [...params, pagination.limit, pagination.offset]
  );

  const stores = rows.map((store) => ({
    id: store.id,
    name: store.name,
    email: store.email,
    address: store.address,
    owner_id: store.owner_id,
    averageRating: store.averageRating !== null ? Number(store.averageRating) : null,
    totalRatings: Number(store.totalRatings),
    created_at: store.created_at,
    updated_at: store.updated_at,
  }));

  return {
    stores,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

async function createStore({ name, email, address, owner_id }) {
  const [ownerRows] = await pool.query(
    'SELECT id, role FROM users WHERE id = ? LIMIT 1',
    [owner_id]
  );

  if (ownerRows.length === 0) {
    throw createHttpError(400, 'Invalid owner_id: user does not exist');
  }

  if (ownerRows[0].role !== 'STORE_OWNER') {
    throw createHttpError(400, 'Invalid owner_id: user must have role STORE_OWNER');
  }

  const [result] = await pool.query(
    'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
    [name, email, address, owner_id]
  );

  return {
    id: result.insertId,
    name,
    email,
    address,
    owner_id,
    averageRating: null,
    totalRatings: 0,
  };
}

module.exports = {
  escapeLike,
  getDashboardStats,
  listUsers,
  getUserById,
  createUser,
  listStores,
  createStore,
};
