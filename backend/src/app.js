const express = require('express');
const cors = require('cors');
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const storeRoutes = require('./routes/storeRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const ownerRoutes = require('./routes/ownerRoutes');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await db.testConnection();
    return res.status(200).json({ status: 'ok', database: 'connected' });
  } catch (err) {
    console.error(
      'Health check failed:',
      err && err.code ? err.code : err && err.message ? err.message : 'Unknown error'
    );
    return res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/owner', ownerRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }

  if (err && err.statusCode) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  console.error('Unhandled error:', err && err.code ? err.code : err && err.message ? err.message : 'Unknown error');
  return res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;
