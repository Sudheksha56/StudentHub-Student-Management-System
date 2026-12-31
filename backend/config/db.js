import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import initSqlJs from 'sql.js';

// Load environment variables from .env
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allow overriding the SQLite file path (e.g., Render Persistent Disk: /var/data/studenthub.db)
const DEFAULT_DB_PATH = path.resolve(__dirname, '..', 'database', 'studenthub.db');
export const DB_PATH = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : DEFAULT_DB_PATH;

const CREATE_STUDENTS_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    registerNumber TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    department TEXT NOT NULL,
    year INTEGER NOT NULL CHECK (year BETWEEN 1 AND 4),
    phone TEXT NOT NULL CHECK (length(phone) = 10 AND phone NOT GLOB '*[^0-9]*'),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updatedAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  );
`;

const CREATE_INDEXES_SQL = [
  'CREATE INDEX IF NOT EXISTS idx_students_department ON students(department);',
  'CREATE INDEX IF NOT EXISTS idx_students_year ON students(year);',
  'CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);',
];

let dbInstance = null;
let initPromise = null;

/**
 * Ensures the parent directory for the SQLite database file exists.
 */
function ensureDatabaseDirectory(filePath) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

/**
 * Writes the current in-memory SQLite database state to disk atomically.
 */
function persistDatabase() {
  if (!dbInstance) return;
  ensureDatabaseDirectory(DB_PATH);
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, buffer);
  fs.renameSync(tempPath, DB_PATH);
}

/**
 * Initializes the SQLite database (pure-JS sql.js) and ensures the students table exists.
 * Safe to call multiple times; reuses the initialized instance.
 */
export async function initializeDatabase() {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const SQL = await initSqlJs();
    ensureDatabaseDirectory(DB_PATH);

    const fileExists = fs.existsSync(DB_PATH);
    if (fileExists) {
      const fileBuffer = fs.readFileSync(DB_PATH);
      dbInstance = new SQL.Database(fileBuffer);
    } else {
      dbInstance = new SQL.Database();
    }

    // Automatically create the students table and helpful indexes on startup
    dbInstance.run(CREATE_STUDENTS_TABLE_SQL);
    for (const indexSql of CREATE_INDEXES_SQL) {
      dbInstance.run(indexSql);
    }

    persistDatabase();
    return dbInstance;
  })();

  try {
    return await initPromise;
  } catch (error) {
    initPromise = null;
    throw error;
  }
}

/**
 * Returns the active SQLite database instance (auto-initializing if needed).
 */
async function getDb() {
  if (!dbInstance) {
    await initializeDatabase();
  }
  return dbInstance;
}

/**
 * Executes a parameterized SELECT query and returns all matching rows as objects.
 */
export async function all(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  try {
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    return rows;
  } finally {
    stmt.free();
  }
}

/**
 * Executes a parameterized SELECT query and returns the first row or null.
 */
export async function get(sql, params = []) {
  const rows = await all(sql, params);
  return rows[0] || null;
}

/**
 * Executes a parameterized INSERT/UPDATE/DELETE query and persists changes to disk.
 */
export async function run(sql, params = []) {
  const db = await getDb();
  db.run(sql, params);

  const changes = db.getRowsModified();
  let lastInsertRowid = null;

  if (/^\s*insert\b/i.test(sql)) {
    const idResult = db.exec('SELECT last_insert_rowid() AS id;');
    if (idResult.length > 0 && idResult[0].values.length > 0) {
      lastInsertRowid = Number(idResult[0].values[0][0]);
    }
  }

  if (changes > 0) {
    persistDatabase();
  }

  return { lastInsertRowid, changes };
}

/**
 * Flushes changes to disk and closes the SQLite database during graceful shutdown.
 */
export async function closeDatabase() {
  if (!dbInstance) return;
  persistDatabase();
  dbInstance.close();
  dbInstance = null;
  initPromise = null;
}
