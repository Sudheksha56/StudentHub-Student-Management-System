import { all, get, run } from '../config/db.js';

const STUDENT_COLUMNS = `
  id,
  name,
  registerNumber,
  email,
  department,
  year,
  phone,
  status,
  createdAt,
  updatedAt
`;

/**
 * Retrieve all students with optional search and multi-field filtering.
 * Uses parameterized SQLite queries to protect against SQL injection.
 */
export async function findAllStudents({ search, department, year, status } = {}) {
  const conditions = [];
  const params = [];

  if (search && String(search).trim() !== '') {
    const searchTerm = `%${String(search).trim()}%`;
    conditions.push(
      '(name LIKE ? OR registerNumber LIKE ? OR email LIKE ? OR department LIKE ?)'
    );
    params.push(searchTerm, searchTerm, searchTerm, searchTerm);
  }

  if (department && String(department).trim() !== '') {
    conditions.push('department = ? COLLATE NOCASE');
    params.push(String(department).trim());
  }

  if (year !== undefined && String(year).trim() !== '') {
    conditions.push('year = ?');
    params.push(Number(year));
  }

  if (status && String(status).trim() !== '') {
    conditions.push('status = ? COLLATE NOCASE');
    params.push(String(status).trim().toLowerCase());
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const query = `
    SELECT ${STUDENT_COLUMNS}
    FROM students
    ${whereClause}
    ORDER BY id DESC
  `;

  return all(query, params);
}

/**
 * Retrieve a single student record by numeric primary key ID.
 */
export async function findStudentById(id) {
  const query = `
    SELECT ${STUDENT_COLUMNS}
    FROM students
    WHERE id = ?
    LIMIT 1
  `;

  return get(query, [Number(id)]);
}

/**
 * Check whether a register number is already used (case-insensitive, optionally excluding an ID).
 */
export async function findByRegisterNumber(registerNumber, excludeId = null) {
  if (excludeId !== null) {
    return get(
      'SELECT id FROM students WHERE registerNumber = ? COLLATE NOCASE AND id <> ? LIMIT 1',
      [registerNumber, Number(excludeId)]
    );
  }

  return get(
    'SELECT id FROM students WHERE registerNumber = ? COLLATE NOCASE LIMIT 1',
    [registerNumber]
  );
}

/**
 * Check whether an email address is already used (case-insensitive, optionally excluding an ID).
 */
export async function findByEmail(email, excludeId = null) {
  if (excludeId !== null) {
    return get(
      'SELECT id FROM students WHERE email = ? COLLATE NOCASE AND id <> ? LIMIT 1',
      [email, Number(excludeId)]
    );
  }

  return get(
    'SELECT id FROM students WHERE email = ? COLLATE NOCASE LIMIT 1',
    [email]
  );
}

/**
 * Insert a new student record and return the newly created row.
 */
export async function createStudent(studentData) {
  const { name, registerNumber, email, department, year, phone, status } =
    studentData;

  const query = `
    INSERT INTO students
      (name, registerNumber, email, department, year, phone, status, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'), strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
  `;

  const result = await run(query, [
    name,
    registerNumber,
    email,
    department,
    Number(year),
    phone,
    status,
  ]);

  return findStudentById(result.lastInsertRowid);
}

/**
 * Update an existing student record and return the updated row (or null if missing).
 */
export async function updateStudent(id, studentData) {
  const { name, registerNumber, email, department, year, phone, status } =
    studentData;

  const query = `
    UPDATE students
    SET
      name = ?,
      registerNumber = ?,
      email = ?,
      department = ?,
      year = ?,
      phone = ?,
      status = ?,
      updatedAt = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
    WHERE id = ?
  `;

  const result = await run(query, [
    name,
    registerNumber,
    email,
    department,
    Number(year),
    phone,
    status,
    Number(id),
  ]);

  if (result.changes === 0) {
    return null;
  }

  return findStudentById(id);
}

/**
 * Delete a student record by ID. Returns true if a record was removed.
 */
export async function deleteStudent(id) {
  const result = await run('DELETE FROM students WHERE id = ?', [Number(id)]);
  return result.changes > 0;
}
