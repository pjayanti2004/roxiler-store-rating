const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

if (!process.env.JWT_SECRET || !process.env.JWT_SECRET.trim()) {
  console.error('Startup error: JWT_SECRET environment variable is required.');
  process.exit(1);
}

const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  testConnection()
    .then(() => {
      console.log('MySQL connection pool ready');
    })
    .catch((err) => {
      console.error('MySQL connection failed:', err.code || err.message);
    });
});
