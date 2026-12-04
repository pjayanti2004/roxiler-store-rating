# Store Rating Platform

Full-stack Store Rating Platform built with React (Vite), Node.js (Express), and MySQL 8.0, supporting `ADMIN`, `USER`, and `STORE_OWNER` roles.

## Prerequisites

- **Node.js:** v20+ (verified on v24.14.0)
- **npm:** v10+ (verified on v11.19.0)
- **MySQL Server:** 8.0
- **MySQL Workbench:** 8.0 (for running the schema script and initial admin setup)

## Project Structure

- `backend/` — Express.js REST API, JWT authentication, and `mysql2/promise` integration
- `backend/sql/schema.sql` — MySQL 8.0 database and table definitions (`users`, `stores`, `ratings`)
- `frontend/` — React + Vite single-page application (`React Router`, `Axios`)

## 1. Database Setup (MySQL Workbench)

1. Ensure your local **MySQL 8.0** server is running (default port `3306`).
2. Open **MySQL Workbench 8.0** and connect to your local MySQL instance.
3. Open `backend/sql/schema.sql` via **File -> Open SQL Script...**.
4. Execute the entire script (**Ctrl + Shift + Enter**). This creates the `roxiler_store_rating` database (`InnoDB`, `utf8mb4`) and the `users`, `stores`, and `ratings` tables.

## 2. Backend Setup

1. Create `backend/.env` by copying `backend/.env.example`:
   ```bash
   cp backend/.env.example backend/.env
   ```
   *(On Windows PowerShell: `Copy-Item backend\.env.example backend\.env`)*
2. Edit `backend/.env` and set your local values:
   - `PORT=5000`
   - `CORS_ORIGIN=http://localhost:5173`
   - `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=roxiler_store_rating`
   - `JWT_SECRET` (required — the server refuses to start if missing or empty)
   - `JWT_EXPIRES_IN=1d`
3. Install dependencies and start the backend server:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
   The API runs on `http://localhost:5000` (`GET /api/health` returns `{"status":"ok"}`).

## 3. Frontend Setup

1. Optionally create `frontend/.env` from `frontend/.env.example` if your backend runs on a non-default URL:
   - `VITE_API_BASE_URL` defaults to `http://localhost:5000/api` when omitted.
2. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   The frontend runs on `http://localhost:5173`.

## 4. Creating the Initial ADMIN Account

Public registration (`/signup` and `POST /api/auth/register`) always creates `USER` accounts only, and `POST /api/admin/users` requires an authenticated `ADMIN`. To bootstrap your first `ADMIN` account manually:

1. Generate a `bcrypt` password hash from the `backend/` directory (replace `<your-strong-password>` with an 8–16 character password containing at least one uppercase letter and one special character):
   ```bash
   cd backend
   node -e "const bcrypt = require('bcrypt'); bcrypt.hash('<your-strong-password>', 10).then(console.log);"
   ```
2. In **MySQL Workbench**, run the following SQL using the generated hash (ensure `name` is 20–60 characters and `address` is at most 400 characters):
   ```sql
   USE roxiler_store_rating;

   INSERT INTO users (name, email, password_hash, address, role)
   VALUES (
     '<20-to-60-character-admin-name>',
     '<admin-email>',
     '<generated-bcrypt-hash>',
     '<admin-address>',
     'ADMIN'
   );
   ```
3. Sign in at `http://localhost:5173/login` with that email and password to access `/admin` and create `USER`, `ADMIN`, or `STORE_OWNER` accounts and stores.
