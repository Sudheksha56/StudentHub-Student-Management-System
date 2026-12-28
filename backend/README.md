# StudentHub – Student Management Backend API

**Codomax Internship — Module 03**

A clean, modular, production-style **RESTful Backend API** built with **Node.js, Express.js, ES Modules, and MySQL** for managing student registration and student records. This service powers the future full-stack integration with the Module 02 React frontend.

---

## Project Overview

In **Module 02**, StudentHub stored records locally in the browser using `LocalStorage`.  
In **Module 03**, this backend replaces client-side persistence with a real **MySQL** relational database exposed through a validated, error-handled **Express.js REST API**.

### Objectives

- Build a modular MVC-style Node.js & Express.js backend using ES modules.
- Store and manage student records persistently in MySQL using `mysql2` connection pooling.
- Provide full CRUD operations, search, and multi-parameter filtering with parameterized SQL queries.
- Enforce thorough input validation, duplicate prevention, and centralized error handling.
- Prepare standardized JSON endpoints ready for **Module 04** full-stack integration.

---

## Features

- **Express.js Server** running on port `5000` with `dotenv`, `cors`, JSON parsing, startup diagnostics, and graceful shutdown (`SIGINT` / `SIGTERM`).
- **Health Check Endpoint** (`GET /api/health`).
- **Full CRUD REST API** for students (`POST`, `GET`, `GET /:id`, `PUT /:id`, `DELETE /:id`).
- **Search & Multi-Filter Queries** by `search` (name, register number, email), `department`, `year`, and `status` — combinable in a single request.
- **SQL Injection Protection** via 100% parameterized queries (`pool.execute`).
- **Complete Validation Middleware** for IDs, bodies, and query parameters.
- **Duplicate Record Protection** returning HTTP `409 Conflict` for duplicate register numbers or emails.
- **Centralized Error Handling** & `404` unknown route handling without exposing passwords or stack traces.
- **Postman Collection** containing 14 requests with automated test assertions and collection variables.

---

## Technologies Used

- **Node.js** (ES Modules)
- **Express.js**
- **MySQL 8.0**
- **mysql2** (Promise-based connection pool)
- **dotenv** (Environment configuration)
- **cors** (Cross-origin access for the React frontend)
- **nodemon** (Auto-reload during development)
- **Postman** (API testing)
- **Git & GitHub**

---

## Backend Architecture

```text
HTTP Request
   │
   ▼
Express Server (server.js)
   ├── CORS & JSON Middleware
   ├── /api/health ─────────────────────────► JSON Health Response
   ├── /api/students (routes/studentRoutes.js)
   │      ├── Validation (middleware/validateStudent.js)
   │      ├── Controller (controllers/studentController.js)
   │      └── Model (models/studentModel.js)
   │              └── MySQL Pool (config/db.js) ───► studenthub_db.students
   ├── Unknown Route (middleware/notFound.js)
   └── Centralized Errors (middleware/errorHandler.js)
```

---

## Project Folder Structure

```text
StudentHub-Backend-API/
|-- config/
|   |-- db.js
|-- controllers/
|   |-- studentController.js
|-- models/
|   |-- studentModel.js
|-- routes/
|   |-- studentRoutes.js
|-- middleware/
|   |-- validateStudent.js
|   |-- errorHandler.js
|   |-- notFound.js
|-- database/
|   |-- database.sql
|   |-- sample-data.sql
|-- postman/
|   |-- StudentHub-API.postman_collection.json
|-- .env
|-- .env.example
|-- .gitignore
|-- server.js
|-- package.json
|-- README.md
```

---

## Database Schema

**Database:** `studenthub_db`  
**Table:** `students`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | `INT UNSIGNED` | `PRIMARY KEY`, `AUTO_INCREMENT` | Unique internal student ID |
| `name` | `VARCHAR(100)` | `NOT NULL` | Student full name |
| `registerNumber` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE` | University/college register number |
| `email` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | Student email address |
| `department` | `VARCHAR(100)` | `NOT NULL` | Academic department |
| `year` | `TINYINT UNSIGNED` | `NOT NULL`, `CHECK (1..4)` | Academic year (1 to 4) |
| `phone` | `VARCHAR(10)` | `NOT NULL`, `CHECK (^[0-9]{10}$)` | 10-digit phone number |
| `status` | `ENUM('active','inactive')` | `NOT NULL`, `DEFAULT 'active'` | Enrollment status |
| `createdAt` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | Record creation timestamp |
| `updatedAt` | `TIMESTAMP` | `ON UPDATE CURRENT_TIMESTAMP` | Last update timestamp |

---

## Installation & Setup

### 1. Prerequisites

- **Node.js** v18+ and **npm**
- **MySQL Server 8.0** (and optionally **MySQL Workbench**)

### 2. MySQL Installation (Windows)

If MySQL is not yet installed:
1. Download **MySQL Installer for Windows** from https://dev.mysql.com/downloads/installer/
2. Install **MySQL Server 8.0** (and **MySQL Workbench**).
3. Set a `root` password during setup and keep the default port `3306`.
4. Ensure the `MySQL80` Windows service is **Running** (`services.msc`).

### 3. Create Database & Load Sample Records

Open **MySQL Workbench** (or the `mysql` CLI) and run:

1. `database/database.sql` — creates `studenthub_db` and the `students` table.
2. `database/sample-data.sql` — inserts 12 valid sample student records across 7 departments.

Using the `mysql` CLI:

```powershell
mysql -u root -p < database/database.sql
mysql -u root -p < database/sample-data.sql
```

### 4. Configure Environment Variables

Copy `.env.example` to `.env` (already created locally) and replace `your_mysql_password` with your actual MySQL password:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=studenthub_db
DB_PORT=3306
```

> **Security:** Never commit `.env` to GitHub. It is already listed in `.gitignore`.

### 5. Install Dependencies

> **Windows PowerShell note:** If PowerShell blocks `npm.ps1`, use `npm.cmd` instead.

```powershell
npm.cmd install
```

### 6. Start the Server

```powershell
# Development mode (auto-reloads with nodemon)
npm.cmd run dev

# Production mode
npm.cmd start
```

Server base URL: `http://localhost:5000`

---

## API Endpoints

| Method | Endpoint | Description | Success Status |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check API health status | `200 OK` |
| `GET` | `/api/students` | Get all students (supports filters) | `200 OK` |
| `GET` | `/api/students/:id` | Get a student by ID | `200 OK` |
| `POST` | `/api/students` | Register a new student | `201 Created` |
| `PUT` | `/api/students/:id` | Update an existing student | `200 OK` |
| `DELETE` | `/api/students/:id` | Delete a student record | `200 OK` |

### Supported Query Parameters (`GET /api/students`)

- `search` — matches `name`, `registerNumber`, or `email`
- `department` — exact department match (e.g. `Computer%20Science`)
- `year` — integer `1` to `4`
- `status` — `active` or `inactive`

Multiple filters can be combined:
```text
GET /api/students?department=Computer%20Science&year=3&status=active&search=Priya
```

### HTTP Status Codes Used

- `200` — Request succeeded
- `201` — Student created successfully
- `400` — Invalid request body, query parameter, or student ID
- `404` — Student or route not found
- `409` — Duplicate register number or email
- `500` — Internal server or database connection error

---

## Example JSON Requests & Responses

### Health Check (`GET /api/health`)

```json
{
  "success": true,
  "message": "StudentHub API is running"
}
```

### Create Student Request (`POST /api/students`)

```json
{
  "name": "Arun Kumar",
  "registerNumber": "26CC001",
  "email": "arun@example.com",
  "department": "Computer and Communication Engineering",
  "year": 2,
  "phone": "9876543210",
  "status": "active"
}
```

### Create Student Response (`201 Created`)

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "id": 1,
    "name": "Arun Kumar",
    "registerNumber": "26CC001",
    "email": "arun@example.com",
    "department": "Computer and Communication Engineering",
    "year": 2,
    "phone": "9876543210",
    "status": "active",
    "createdAt": "2026-12-20T16:00:00.000Z",
    "updatedAt": "2026-12-20T16:00:00.000Z"
  }
}
```

### Error Response (`404 Not Found`)

```json
{
  "success": false,
  "message": "Student not found"
}
```

---

## Postman Testing Instructions

1. Open **Postman**.
2. Click **Import** → select `postman/StudentHub-API.postman_collection.json`.
3. Ensure `baseUrl` is set to `http://localhost:5000`.
4. Start the backend server (`npm.cmd run dev`).
5. Run the 14 requests in order (or use **Run collection**). Request #4 automatically saves `createdStudentId` for requests #5 and #6.

---

## Module 02 → Module 03 → Module 04 Relationship

- **Module 02:** StudentHub React frontend using browser `LocalStorage`.
- **Module 03 (This Project):** StudentHub Node.js + Express.js + MySQL REST API using compatible field names (`id`, `name`, `registerNumber`, `email`, `department`, `year`, `phone`, `status`).
- **Module 04:** Full-stack integration connecting the Module 02 React dashboard to this Module 03 API via `fetch` / `axios`.

---

## Future Improvements

- JWT authentication and role-based administrator access control
- Pagination and column sorting for large student directories
- Attendance, marks, and course management endpoints
- Automated integration testing with Jest/Supertest and CI workflows
- OpenAPI / Swagger API documentation

---

## Author

**Sudheksha P.**  
B.E. Computer and Communication Engineering  
V.S.B Engineering College, Karur  
GitHub: https://github.com/Sudheksha56
