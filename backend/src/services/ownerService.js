const { pool } = require('../config/db');
const { createHttpError } = require('./authService');

async function getOwnerDashboard(ownerId) {
  const [rows] = await pool.query(
    `SELECT
       s.id,
       s.name,
       ROUND(AVG(r.rating), 2) AS averageRating,
       COUNT(r.id) AS totalRatings
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     WHERE s.owner_id = ?
     GROUP BY s.id, s.name
     ORDER BY s.id ASC`,
    [ownerId]
  );

  const stores = rows.map((row) => ({
    id: row.id,
    name: row.name,
    averageRating: row.averageRating !== null ? Number(row.averageRating) : null,
    totalRatings: Number(row.totalRatings),
  }));

  return { stores };
}

async function getStoreRatingsForOwner({ ownerId, storeId, pagination }) {
  const [storeRows] = await pool.query(
    'SELECT id, name FROM stores WHERE id = ? AND owner_id = ? LIMIT 1',
    [storeId, ownerId]
  );

  if (storeRows.length === 0) {
    throw createHttpError(404, 'Store not found');
  }

  const store = storeRows[0];

  const [countRows] = await pool.query(
    'SELECT COUNT(*) AS total FROM ratings WHERE store_id = ?',
    [store.id]
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT
       u.id AS userId,
       u.name,
       u.email,
       r.rating,
       r.created_at,
       r.updated_at
     FROM ratings r
     INNER JOIN users u ON u.id = r.user_id
     WHERE r.store_id = ?
     ORDER BY r.updated_at DESC, r.id DESC
     LIMIT ? OFFSET ?`,
    [store.id, pagination.limit, pagination.offset]
  );

  const ratings = rows.map((row) => ({
    userId: row.userId,
    name: row.name,
    email: row.email,
    rating: Number(row.rating),
    created_at: row.created_at,
    updated_at: row.updated_at,
  }));

  return {
    store: {
      id: store.id,
      name: store.name,
    },
    ratings,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

module.exports = {
  getOwnerDashboard,
  getStoreRatingsForOwner,
};
