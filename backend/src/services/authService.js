const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const SALT_ROUNDS = 10;

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function formatUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    address: user.address,
    role: user.role,
  };
}

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured');
  }

  return jwt.sign(
    { id: user.id, role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function registerUser({ name, email, address, password }) {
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
      "INSERT INTO users (name, email, password_hash, address, role) VALUES (?, ?, ?, ?, 'USER')",
      [name, email, passwordHash, address]
    );

    const user = formatUser({
      id: result.insertId,
      name,
      email,
      address,
      role: 'USER',
    });

    const token = signToken(user);
    return { user, token };
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      throw createHttpError(409, 'Email is already registered');
    }
    throw err;
  }
}

async function loginUser({ email, password }) {
  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, address, role FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (rows.length === 0) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const user = rows[0];
  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    throw createHttpError(401, 'Invalid email or password');
  }

  const safeUser = formatUser(user);
  const token = signToken(safeUser);
  return { user: safeUser, token };
}

async function changeUserPassword({ userId, currentPassword, newPassword }) {
  const [rows] = await pool.query(
    'SELECT id, password_hash FROM users WHERE id = ? LIMIT 1',
    [userId]
  );

  if (rows.length === 0) {
    throw createHttpError(404, 'User not found');
  }

  const user = rows[0];
  const isCurrentValid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!isCurrentValid) {
    throw createHttpError(400, 'Current password is incorrect');
  }

  const newPasswordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await pool.query(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [newPasswordHash, userId]
  );
}

module.exports = {
  SALT_ROUNDS,
  createHttpError,
  formatUser,
  registerUser,
  loginUser,
  changeUserPassword,
};
