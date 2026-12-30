/**
 * StudentHub REST API Service (Module 04)
 * Connects the React frontend to the Node.js / Express / MySQL backend.
 *
 * Environment variables:
 *   - Production (Vercel): set VITE_API_URL (e.g., https://your-backend.onrender.com)
 *   - Local development:   defaults to http://localhost:5000/api only in Vite DEV mode
 */

const configuredUrl = String(
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL)) ||
    ''
).trim();

/**
 * Normalizes an API base URL so that "/api" is included exactly once.
 */
export function normalizeApiBaseUrl(url) {
  const trimmed = String(url || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  // Strip any repeated trailing "/api" segments so we append "/api" exactly once
  const withoutTrailingApi = trimmed.replace(/(\/api)+$/i, '');
  return `${withoutTrailingApi}/api`;
}

/**
 * Normalizes a relative endpoint path so "/api" is never duplicated.
 */
function normalizeEndpoint(endpoint) {
  const cleaned = String(endpoint || '').trim();
  const withLeadingSlash = cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
  return withLeadingSlash.replace(/^\/api(\/|$)/i, '/');
}

export const API_BASE_URL = configuredUrl
  ? normalizeApiBaseUrl(configuredUrl)
  : typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV
    ? 'http://localhost:5000/api'
    : '';

/**
 * Returns the backend server origin (without the trailing "/api") for user messages.
 */
export function getApiServerOrigin() {
  return API_BASE_URL ? API_BASE_URL.replace(/\/api$/i, '') : '';
}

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
  if (!API_BASE_URL) {
    throw new ApiError(
      'Production API URL is not configured. Set VITE_API_URL in your Vercel environment variables and redeploy.',
      { status: 0, isNetworkError: true }
    );
  }

  const url = `${API_BASE_URL}${normalizeEndpoint(endpoint)}`;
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
      `Unable to reach the StudentHub API server at ${getApiServerOrigin()}. Please verify the backend is running and CORS allows this frontend.`,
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
