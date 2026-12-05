const mysql = require('mysql2/promise');

// Intended for local MySQL 8.0 development without TLS/SSL; set to "false" and enable TLS/SSL in remote production.
const allowPublicKeyRetrieval =
  (process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL ?? 'true').trim().toLowerCase() !== 'false';

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  allowPublicKeyRetrieval,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
  } finally {
    connection.release();
  }
}

module.exports = {
  pool,
  testConnection,
};
