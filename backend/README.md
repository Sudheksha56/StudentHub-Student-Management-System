# StudentHub – Student Management Backend API (SQLite Edition)

A clean, modular **RESTful Backend API** built with **Node.js, Express.js, ES Modules, and SQLite (`sql.js`)** for managing student registration and student records. Uses pure-JavaScript SQLite so it deploys effortlessly on **Render** with zero external database setup or native compilation.

---

## Features

- **Zero-Config SQLite Database (`sql.js`)** — automatically creates the `students` table and indexes on server startup (`backend/database/studenthub.db`).
- **Full CRUD REST API** (`POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`).
- **Search & Multi-Filter Queries** (`search` across name, register number, email, department; plus `department`, `year`, and `status`).
- **Validation & Duplicate Protection** (`400 Bad Request` on invalid inputs, `409 Conflict` on duplicate register numbers or emails, case-insensitive).
- **Parameterized SQL Queries** to prevent SQL injection.
- **Render Ready** — binds to `0.0.0.0` using `process.env.PORT` and configures CORS for Vercel frontend origins.
- **Atomic File Persistence** — writes safely to disk after every modification and closes gracefully on `SIGINT` / `SIGTERM`.

---

## Environment Variables (`backend/.env`)

Copy `.env.example` to `.env` if you want to customize defaults (not required for local quick start):

```env
PORT=5000
# Optional custom path (e.g., Render Persistent Disk: /var/data/studenthub.db)
# DB_PATH=./database/studenthub.db
CORS_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
```

> **Security:** Never commit `.env` or `*.db` files to GitHub. Both are excluded by `.gitignore`.

---

## Installation & Running Locally

```powershell
cd backend
npm.cmd install

# Production start
npm.cmd start

# Development auto-reload (nodemon)
npm.cmd run dev
```

- Health Check: `http://localhost:5000/api/health`
- Students API: `http://localhost:5000/api/students`

---

## API Endpoints

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check API health status | `200 OK` |
| `GET` | `/api/students` | List students (supports `search`, `department`, `year`, `status`) | `200 OK` |
| `GET` | `/api/students/:id` | Get a student by ID | `200 OK` |
| `POST` | `/api/students` | Create a new student | `201 Created` |
| `PUT` | `/api/students/:id` | Update an existing student | `200 OK` |
| `DELETE` | `/api/students/:id` | Delete a student record | `200 OK` |

---

## Render Deployment Notes

- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `CORS_ORIGIN=https://your-vercel-app.vercel.app` (no trailing slash)
  - Optional: attach a **Render Persistent Disk** and set `DB_PATH=/var/data/studenthub.db` so records survive redeploys and restarts. *(Without a Persistent Disk, Render's free-tier filesystem resets when the service restarts or redeploys.)*

---

## Author

**Sudheksha P.**  
B.E. Computer and Communication Engineering  
V.S.B Engineering College, Karur  
GitHub: https://github.com/Sudheksha56
