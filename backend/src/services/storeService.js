const { pool } = require('../config/db');
const { escapeLike } = require('./adminService');

function buildStoreSearchWhere(filters) {
  const conditions = [];
  const params = [];

  if (filters.name !== undefined) {
    conditions.push("s.name LIKE ? ESCAPE '!'");
    params.push(`%${escapeLike(filters.name)}%`);
  }

  if (filters.address !== undefined) {
    conditions.push("s.address LIKE ? ESCAPE '!'");
    params.push(`%${escapeLike(filters.address)}%`);
  }

  if (filters.search !== undefined) {
    const pattern = `%${escapeLike(filters.search)}%`;
    conditions.push("(s.name LIKE ? ESCAPE '!' OR s.address LIKE ? ESCAPE '!')");
    params.push(pattern, pattern);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

async function listStoresForUser({ userId, filters, pagination, sort }) {
  const { whereClause, params } = buildStoreSearchWhere(filters);

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM stores s ${whereClause}`,
    params
  );
  const total = Number(countRows[0].total);

  const [rows] = await pool.query(
    `SELECT
       s.id,
       s.name,
       s.address,
       ROUND(AVG(r.rating), 2) AS averageRating,
       COUNT(r.id) AS totalRatings,
       MAX(ur.rating) AS userRating
     FROM stores s
     LEFT JOIN ratings r ON r.store_id = s.id
     LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = ?
     ${whereClause}
     GROUP BY s.id, s.name, s.address
     ORDER BY ${sort.sortColumn} ${sort.sortDirection}
     LIMIT ? OFFSET ?`,
    [userId, ...params, pagination.limit, pagination.offset]
  );

  const stores = rows.map((row) => ({
    id: row.id,
    name: row.name,
    address: row.address,
    averageRating: row.averageRating !== null ? Number(row.averageRating) : null,
    totalRatings: Number(row.totalRatings),
    userRating: row.userRating !== null ? Number(row.userRating) : null,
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

module.exports = {
  listStoresForUser,
};
