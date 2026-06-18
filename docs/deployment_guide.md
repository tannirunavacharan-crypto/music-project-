# Deployment Guide

This guide details steps for deploying the backend API and frontend React dashboard to production hosting providers.

---

## 1. Database Setup

### Option A: MySQL (Production Recommended)
1. Provision a managed MySQL database on a hosting provider (Aiven, PlanetScale, Railway, AWS RDS, etc.).
2. Obtain the database URI or connection parameters:
   - `DB_HOST`: Host domain (e.g. `aws.rds.com`)
   - `DB_USER`: Username (e.g. `admin`)
   - `DB_PASSWORD`: Password string
   - `DB_NAME`: Database schema name
   - `DB_PORT`: Connection port (default: `3306`)
3. On deployment boot, the backend API will automatically run table DDLs and seed default accounts/data if empty.

### Option B: SQLite (Development / Standalone)
1. If no `DB_HOST` env variable is set, the API defaults to SQLite.
2. The SQLite database is created locally at `backend/db/music_tracker.db`.
3. Note: On serverless platforms (Heroku, Render free tier), the disk is ephemeral. Any local SQLite writes will be wiped out when the server spins down. Use a managed MySQL database for persistent production data.

---

## 2. Backend Deployment (Render / Railway)

### Steps for Render:
1. Log in to **Render** and click **New** -> **Web Service**.
2. Link your GitHub repository and select the subfolder `/backend` as the base directory (Root Directory: `backend`).
3. Runtime: **Node**.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Add the following **Environment Variables**:
   - `PORT`: `5000` (or leave empty, Render binds default port)
   - `JWT_SECRET`: A secure random string (e.g., `akbhuker_secure_studio_hash_key_2026`)
   - `DB_HOST`: MySQL database host domain (omit if using SQLite)
   - `DB_USER`: MySQL username
   - `DB_PASSWORD`: MySQL password
   - `DB_NAME`: MySQL database name
   - `DB_PORT`: `3306`
7. Click **Deploy Web Service**.
8. Record the deployed service URL (e.g., `https://akbhuker-api.onrender.com`).

---

## 3. Frontend Deployment (Vercel)

The React frontend compiles to static HTML/JS/CSS assets and is ideal for hosting on Vercel.

### Steps for Vercel:
1. Log in to **Vercel** and click **Add New** -> **Project**.
2. Select your repository.
3. In configure project settings:
   - Framework Preset: **Vite** or **Other**.
   - Root Directory: `frontend`.
   - Build Command: `npm run build`.
   - Output Directory: `dist`.
4. Under **Environment Variables**, add:
   - `VITE_API_URL`: Your deployed backend API URL (e.g., `https://akbhuker-api.onrender.com/api`).
5. Click **Deploy**.
6. Vercel will build the React assets and deploy to a subdomain (e.g., `https://akbhuker-tracker.vercel.app`).

---

## 4. CORS Whitelisting

If your backend is running on Render and your frontend is running on Vercel, you need to ensure Render accepts requests from your Vercel domain.

In `backend/server.js`, CORS is configured as:
```javascript
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));
```

To white-list your production Vercel domain, you can update `server.js` or add an environment variable to dynamically load allowed origins:
```javascript
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:5173', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```
Then add `ALLOWED_ORIGINS` to your Render environment variables (e.g., `ALLOWED_ORIGINS=http://localhost:5173,https://akbhuker-tracker.vercel.app`).
