import pool from '../config/db.js';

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
 * Uses parameterized queries to protect against SQL injection.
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
    conditions.push('department = ?');
    params.push(String(department).trim());
  }

  if (year !== undefined && String(year).trim() !== '') {
    conditions.push('year = ?');
    params.push(Number(year));
  }

  if (status && String(status).trim() !== '') {
    conditions.push('status = ?');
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

  const [rows] = await pool.execute(query, params);
  return rows;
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

  const [rows] = await pool.execute(query, [id]);
  return rows[0] || null;
}

/**
 * Check whether a register number is already used (optionally excluding a specific student ID).
 */
export async function findByRegisterNumber(registerNumber, excludeId = null) {
  if (excludeId !== null) {
    const [rows] = await pool.execute(
      'SELECT id FROM students WHERE registerNumber = ? AND id <> ? LIMIT 1',
      [registerNumber, excludeId]
    );
    return rows[0] || null;
  }

  const [rows] = await pool.execute(
    'SELECT id FROM students WHERE registerNumber = ? LIMIT 1',
    [registerNumber]
  );
  return rows[0] || null;
}

/**
 * Check whether an email address is already used (optionally excluding a specific student ID).
 */
export async function findByEmail(email, excludeId = null) {
  if (excludeId !== null) {
    const [rows] = await pool.execute(
      'SELECT id FROM students WHERE email = ? AND id <> ? LIMIT 1',
      [email, excludeId]
    );
    return rows[0] || null;
  }

  const [rows] = await pool.execute(
    'SELECT id FROM students WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

/**
 * Insert a new student record and return the newly created row.
 */
export async function createStudent(studentData) {
  const { name, registerNumber, email, department, year, phone, status } =
    studentData;

  const query = `
    INSERT INTO students
      (name, registerNumber, email, department, year, phone, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await pool.execute(query, [
    name,
    registerNumber,
    email,
    department,
    year,
    phone,
    status,
  ]);

  return findStudentById(result.insertId);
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
      status = ?
    WHERE id = ?
  `;

  const [result] = await pool.execute(query, [
    name,
    registerNumber,
    email,
    department,
    year,
    phone,
    status,
    id,
  ]);

  if (result.affectedRows === 0) {
    return null;
  }

  return findStudentById(id);
}

/**
 * Delete a student record by ID. Returns true if a record was removed.
 */
export async function deleteStudent(id) {
  const [result] = await pool.execute('DELETE FROM students WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
