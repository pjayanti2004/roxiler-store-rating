const { pool } = require('../config/db');
const { createHttpError } = require('./authService');

async function upsertUserRating({ userId, storeId, rating }) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [storeRows] = await connection.query(
      'SELECT id FROM stores WHERE id = ? LIMIT 1',
      [storeId]
    );

    if (storeRows.length === 0) {
      throw createHttpError(404, 'Store not found');
    }

    const [existingRows] = await connection.query(
      'SELECT id FROM ratings WHERE user_id = ? AND store_id = ? LIMIT 1 FOR UPDATE',
      [userId, storeId]
    );

    let created = false;
    if (existingRows.length > 0) {
      await connection.query(
        'UPDATE ratings SET rating = ? WHERE id = ?',
        [rating, existingRows[0].id]
      );
    } else {
      created = true;
      await connection.query(
        'INSERT INTO ratings (user_id, store_id, rating) VALUES (?, ?, ?)',
        [userId, storeId, rating]
      );
    }

    const [savedRows] = await connection.query(
      `SELECT id, store_id, rating, created_at, updated_at
       FROM ratings
       WHERE user_id = ? AND store_id = ?
       LIMIT 1`,
      [userId, storeId]
    );

    const [summaryRows] = await connection.query(
      `SELECT
         ROUND(AVG(rating), 2) AS averageRating,
         COUNT(id) AS totalRatings
       FROM ratings
       WHERE store_id = ?`,
      [storeId]
    );

    await connection.commit();

    const saved = savedRows[0];
    const summary = summaryRows[0];

    return {
      created,
      rating: {
        id: saved.id,
        store_id: saved.store_id,
        rating: Number(saved.rating),
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      },
      storeSummary: {
        store_id: storeId,
        averageRating: summary.averageRating !== null ? Number(summary.averageRating) : null,
        totalRatings: Number(summary.totalRatings),
      },
    };
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {
      // Preserve original error
    }
    throw err;
  } finally {
    connection.release();
  }
}

module.exports = {
  upsertUserRating,
};
