import { DEFAULT_SETTINGS, SAMPLE_STUDENTS } from './constants.js';

export const STORAGE_KEYS = {
  STUDENTS: 'studenthub_students_v1',
  INITIALIZED: 'studenthub_initialized_v1',
  ACTIVITY: 'studenthub_activity_v1',
  SETTINGS: 'studenthub_settings_v1',
};

const MAX_ACTIVITY_ITEMS = 12;

/**
 * Safely read and parse JSON from LocalStorage.
 */
function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read "${key}" from LocalStorage:`, error);
    return fallback;
  }
}

/**
 * Safely write JSON to LocalStorage.
 */
function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Failed to write "${key}" to LocalStorage:`, error);
    return false;
  }
}

/**
 * Load students from LocalStorage. Seeds sample student records on first launch only.
 */
export function loadStudents() {
  const isInitialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);

  if (!isInitialized) {
    const seeded = SAMPLE_STUDENTS.map((student) => ({ ...student }));
    saveStudents(seeded);
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return seeded;
  }

  const parsed = readJSON(STORAGE_KEYS.STUDENTS, []);
  return Array.isArray(parsed) ? parsed : [];
}

/**
 * Persist the student records array to LocalStorage.
 */
export function saveStudents(students) {
  return writeJSON(STORAGE_KEYS.STUDENTS, students);
}

/**
 * Generate the next unique numeric internal student ID.
 */
export function generateNextStudentId(students) {
  if (!Array.isArray(students) || students.length === 0) {
    return 1;
  }
  const maxId = students.reduce((max, student) => {
    const numericId = Number(student.id);
    return Number.isFinite(numericId) && numericId > max ? numericId : max;
  }, 0);
  return maxId + 1;
}

/**
 * Reset records back to the default sample dataset.
 */
export function getSampleStudentsCopy() {
  return SAMPLE_STUDENTS.map((student) => ({ ...student }));
}

/**
 * Load activity log notifications.
 */
export function loadActivityLog() {
  const parsed = readJSON(STORAGE_KEYS.ACTIVITY, null);
  if (Array.isArray(parsed)) return parsed;
  return [
    {
      id: 'welcome-1',
      type: 'info',
      message: 'Sample student records loaded for your first visit.',
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    },
  ];
}

/**
 * Save activity log notifications (keeps the most recent items).
 */
export function saveActivityLog(items) {
  return writeJSON(STORAGE_KEYS.ACTIVITY, items.slice(0, MAX_ACTIVITY_ITEMS));
}

/**
 * Load administrator profile settings.
 */
export function loadSettings() {
  const stored = readJSON(STORAGE_KEYS.SETTINGS, null);
  if (stored && typeof stored === 'object') {
    return {
      adminName: stored.adminName || DEFAULT_SETTINGS.adminName,
      institutionName: stored.institutionName || DEFAULT_SETTINGS.institutionName,
    };
  }
  return { ...DEFAULT_SETTINGS };
}

/**
 * Save administrator profile settings.
 */
export function saveSettings(settings) {
  return writeJSON(STORAGE_KEYS.SETTINGS, settings);
}

/**
 * Calculate LocalStorage footprint in bytes for StudentHub keys.
 */
export function getStorageByteSize() {
  try {
    let totalBytes = 0;
    Object.values(STORAGE_KEYS).forEach((key) => {
      const value = window.localStorage.getItem(key) || '';
      totalBytes += new Blob([key + value]).size;
    });
    return totalBytes;
  } catch {
    return 0;
  }
}

/**
 * Escape a single CSV cell per RFC 4180.
 */
function escapeCsvCell(value) {
  const stringValue = String(value ?? '');
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

/**
 * Export student records to a downloadable CSV file.
 */
export function exportStudentsToCSV(students) {
  const headers = [
    'ID',
    'Student Name',
    'Register Number',
    'Email',
    'Department',
    'Academic Year',
    'Phone Number',
    'Status',
  ];

  const rows = students.map((student) => [
    student.id,
    student.name,
    student.registerNumber,
    student.email,
    student.department,
    `Year ${student.year}`,
    student.phone,
    student.status,
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  const blob = new Blob([`\uFEFF${csvLines.join('\r\n')}`], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.href = url;
  link.download = `studenthub_students_${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
