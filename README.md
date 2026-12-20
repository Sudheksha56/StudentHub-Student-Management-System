# StudentHub — Student Registration & Management System

A modern, responsive, dark-themed **Student Registration & Management Application** built with **React.js, Vite, JavaScript, HTML5, and CSS3** for **Internship Module 02**.

StudentHub provides college administrators with a clean, functional workspace to register new students, browse and search records, filter by department, edit or delete entries with validation and confirmations, export records to CSV, and persist everything automatically using browser `LocalStorage`.

---

## Features

- **Premium Modern Dark Dashboard**
  - Custom `#0B1020` / `#0D1424` / `#151E30` dark theme with `#8B7CFF` & `#6366F1` violet-indigo accents.
  - Responsive sidebar navigation with active route indicators and collapsible mobile menu.
  - Top navigation bar with dynamic page title, breadcrumb navigation, current date, interactive activity notifications popover, and administrator profile menu.
- **Real-Time Statistics Cards**
  - Automatically updates **Total Students**, **Active Students** (with active percentage), **Total Departments**, and **Academic Years** whenever records change.
- **Full CRUD Operations**
  - **Create:** Dedicated registration form with automatic sequential ID generation.
  - **Read:** Clean, horizontally scrollable student directory table with initials avatars, register number badges, status pills, and live counts.
  - **Update:** Reusable form opened inside a sleek edit modal with instant validation and saving.
  - **Delete:** Safe deletion guarded by a confirmation dialog.
- **Comprehensive Form Validation**
  - Required-field validation for Student Name, Register Number, Email Address, Phone Number, Department, and Academic Year.
  - Strict email format validation.
  - Exact 10-digit numeric phone number validation.
  - Case-insensitive duplicate Register Number detection (supports editing without self-conflict).
  - Inline error messages and real-time validation feedback.
- **Search, Filter & Insights**
  - Live search across **Student Name**, **Register Number**, and **Email Address**.
  - Department filter dropdown covering all 7 engineering departments.
  - Clickable Department Enrollment breakdown bars on the Dashboard to quickly filter records.
  - One-click **Clear Filters** button and contextual empty states.
- **Browser LocalStorage Persistence**
  - Seeds 8 realistic sample records (including `Arun Kumar` / `26CC001`) on first launch.
  - Automatically persists additions, edits, deletions, activity history, and admin profile settings.
  - Compatible JSON schema ready for backend integration in future internship modules.
- **Additional Enhancements**
  - **CSV Export** with proper RFC 4180 escaping and UTF-8 BOM for Excel compatibility.
  - **Toast Notifications** for success, error, and info feedback.
  - **Settings & Data Management** page to update admin display name/institution, inspect LocalStorage usage, restore sample data, or clear all records.
  - Fully responsive layout across desktops, laptops, tablets, and mobile phones.

---

## Technologies Used

- **React 18** (Functional Components, `useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`)
- **Vite 6** (Fast dev server and production bundler)
- **JavaScript (ES6+)**
- **HTML5 & CSS3** (CSS Custom Properties, Flexbox, CSS Grid, Responsive Media Queries)
- **Lucide React** (Modern icon library)
- **Browser LocalStorage API** (Client-side persistence for Module 02)

---

## Project Folder Structure

```text
StudentHub-Student-Management-System/
|-- public/
|   |-- favicon.svg
|-- src/
|   |-- assets/
|   |-- components/
|   |   |-- ConfirmDialog.jsx
|   |   |-- Navbar.jsx
|   |   |-- Notification.jsx
|   |   |-- SearchBar.jsx
|   |   |-- Sidebar.jsx
|   |   |-- StatCard.jsx
|   |   |-- StudentForm.jsx
|   |   |-- StudentTable.jsx
|   |-- pages/
|   |   |-- Dashboard.jsx
|   |   |-- Settings.jsx
|   |-- utils/
|   |   |-- constants.js
|   |   |-- storage.js
|   |-- App.jsx
|   |-- main.jsx
|   |-- styles.css
|-- .gitignore
|-- index.html
|-- package.json
|-- README.md
|-- vite.config.js
```

---

## Data Structure

Each student record follows a consistent JSON format ready for future backend/database modules:

```json
{
  "id": 1,
  "name": "Arun Kumar",
  "registerNumber": "26CC001",
  "email": "arun@gmail.com",
  "department": "Computer and Communication Engineering",
  "year": "2",
  "phone": "9876543210",
  "status": "Active"
}
```

---

## Installation & Running Locally

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes bundled with Node.js)

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev

# 3. Create a production build
npm run build

# 4. Preview the production build locally
npm run preview
```

After running `npm run dev`, open the local URL printed in the terminal (default: `http://localhost:5173`).

---

## Screenshots

> Add your screenshots here after running the application locally.

- `docs/dashboard.png` — Main Dashboard with Statistics Cards & Recent Student Records
- `docs/students.png` — Full Student Directory with Search & Department Filter
- `docs/add-student.png` — Student Registration Form with Validation
- `docs/mobile.png` — Responsive Mobile View with Collapsible Sidebar

---

## Future Improvements (Upcoming Modules)

- Backend REST API integration (Node.js / Express)
- Database persistence (MongoDB / MySQL / Firebase)
- Administrator authentication & role-based access control
- Student profile detail view, attendance tracking, and marks management
- Bulk CSV import, pagination, and column sorting
