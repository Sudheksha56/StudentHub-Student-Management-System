/**
 * StudentHub REST API Service (Module 04)
 * Connects the React frontend to the Node.js / Express / MySQL backend.
 */

const rawBaseUrl =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE_URL) ||
  'http://localhost:5000/api';

function normalizeApiBaseUrl(url) {
  const trimmed = String(url || '').trim().replace(/\/+$/, '');
  if (!trimmed) return 'http://localhost:5000/api';
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(rawBaseUrl);

/**
 * Structured error returned when an API call fails or the server is unreachable.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, errors = [], isNetworkError = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.isNetworkError = isNetworkError;
  }
}

/**
 * Normalizes a student record coming from the MySQL backend for UI display.
 * Backend stores status as lowercase ("active" | "inactive") and year as integer (1..4).
 */
export function normalizeStudent(record) {
  if (!record || typeof record !== 'object') return record;
  const rawStatus = String(record.status || 'active').toLowerCase();
  return {
    id: Number(record.id),
    name: String(record.name || ''),
    registerNumber: String(record.registerNumber || ''),
    email: String(record.email || ''),
    department: String(record.department || ''),
    year: String(record.year ?? ''),
    phone: String(record.phone || ''),
    status: rawStatus === 'inactive' ? 'Inactive' : 'Active',
    createdAt: record.createdAt || null,
    updatedAt: record.updatedAt || null,
  };
}

/**
 * Formats frontend form data to match the backend REST API payload contract.
 */
export function toApiPayload(student) {
  return {
    name: String(student.name || '').trim(),
    registerNumber: String(student.registerNumber || '').trim().toUpperCase(),
    email: String(student.email || '').trim().toLowerCase(),
    department: String(student.department || '').trim(),
    year: Number(student.year),
    phone: String(student.phone || '').trim(),
    status: String(student.status || 'active').trim().toLowerCase(),
  };
}

/**
 * Shared fetch wrapper with JSON parsing and consistent error handling.
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new ApiError(
      'Unable to reach the StudentHub API server. Ensure the backend is running on ' +
        API_BASE_URL.replace(/\/api$/, '') +
        '.',
      { status: 0, isNetworkError: true }
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      (data && data.message) ||
      `Request failed with status ${response.status}.`;
    const errors = data && Array.isArray(data.errors) ? data.errors : [];
    throw new ApiError(message, {
      status: response.status,
      errors,
      isNetworkError: false,
    });
  }

  return data;
}

/**
 * GET /api/health
 */
export async function checkHealth() {
  return request('/health', { method: 'GET' });
}

/**
 * GET /api/students (supports search, department, year, status filters)
 */
export async function getStudents(filters = {}) {
  const params = new URLSearchParams();

  if (filters.search && String(filters.search).trim() !== '') {
    params.set('search', String(filters.search).trim());
  }
  if (filters.department && filters.department !== 'All') {
    params.set('department', filters.department);
  }
  if (filters.year && filters.year !== 'All') {
    params.set('year', String(filters.year));
  }
  if (filters.status && filters.status !== 'All') {
    params.set('status', String(filters.status).toLowerCase());
  }

  const queryString = params.toString();
  const response = await request(queryString ? `/students?${queryString}` : '/students', {
    method: 'GET',
  });

  const rows = Array.isArray(response?.data) ? response.data : [];
  return rows.map(normalizeStudent);
}

/**
 * GET /api/students/:id
 */
export async function getStudentById(id) {
  const response = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
  return normalizeStudent(response?.data);
}

/**
 * POST /api/students
 */
export async function createStudent(student) {
  const response = await request('/students', {
    method: 'POST',
    body: JSON.stringify(toApiPayload(student)),
  });
  return normalizeStudent(response?.data);
}

/**
 * PUT /api/students/:id
 */
export async function updateStudent(id, student) {
  const response = await request(`/students/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(toApiPayload(student)),
  });
  return normalizeStudent(response?.data);
}

/**
 * DELETE /api/students/:id
 */
export async function deleteStudent(id) {
  return request(`/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
