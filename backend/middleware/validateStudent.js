const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^\d{10}$/;
const POSITIVE_INT_REGEX = /^\d+$/;
const VALID_STATUSES = ['active', 'inactive'];

/**
 * Validates that the :id route parameter is a positive integer.
 */
export function validateStudentId(req, res, next) {
  const { id } = req.params;

  if (!id || !POSITIVE_INT_REGEX.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID. Please provide a valid positive integer.',
    });
  }

  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid student ID. Please provide a valid positive integer.',
    });
  }

  req.studentId = numericId;
  return next();
}

/**
 * Validates query parameters for searching and filtering students.
 */
export function validateFilterQuery(req, res, next) {
  const errors = [];
  const { year, status } = req.query;

  if (year !== undefined && String(year).trim() !== '') {
    const yearStr = String(year).trim();
    const numericYear = Number(yearStr);
    if (
      !POSITIVE_INT_REGEX.test(yearStr) ||
      !Number.isInteger(numericYear) ||
      numericYear < 1 ||
      numericYear > 4
    ) {
      errors.push('Query parameter "year" must be an integer between 1 and 4.');
    }
  }

  if (status !== undefined && String(status).trim() !== '') {
    const normalizedStatus = String(status).trim().toLowerCase();
    if (!VALID_STATUSES.includes(normalizedStatus)) {
      errors.push('Query parameter "status" must be either "active" or "inactive".');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  return next();
}

/**
 * Validates and normalizes request body fields for creating or updating a student.
 */
export function validateStudentBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request body. Please send a valid JSON object.',
    });
  }

  const errors = [];
  const {
    name,
    registerNumber,
    email,
    department,
    year,
    phone,
    status,
  } = req.body;

  // Name
  const cleanName = typeof name === 'string' ? name.trim() : '';
  if (!cleanName) {
    errors.push('Student name is required.');
  } else if (cleanName.length < 2 || cleanName.length > 100) {
    errors.push('Student name must be between 2 and 100 characters.');
  }

  // Register Number
  const cleanRegisterNumber =
    typeof registerNumber === 'string' ? registerNumber.trim().toUpperCase() : '';
  if (!cleanRegisterNumber) {
    errors.push('Register number is required.');
  } else if (cleanRegisterNumber.length < 3 || cleanRegisterNumber.length > 50) {
    errors.push('Register number must be between 3 and 50 characters.');
  }

  // Email
  const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!cleanEmail) {
    errors.push('Email address is required.');
  } else if (cleanEmail.length > 150 || !EMAIL_REGEX.test(cleanEmail)) {
    errors.push('Please provide a valid email address.');
  }

  // Department
  const cleanDepartment = typeof department === 'string' ? department.trim() : '';
  if (!cleanDepartment) {
    errors.push('Department is required.');
  } else if (cleanDepartment.length > 100) {
    errors.push('Department name must not exceed 100 characters.');
  }

  // Academic Year (1 to 4; accepts integer or numeric string for Module 02 compatibility)
  const yearStr = year !== undefined && year !== null ? String(year).trim() : '';
  const numericYear = Number(yearStr);
  if (!yearStr) {
    errors.push('Academic year is required.');
  } else if (
    !POSITIVE_INT_REGEX.test(yearStr) ||
    !Number.isInteger(numericYear) ||
    numericYear < 1 ||
    numericYear > 4
  ) {
    errors.push('Academic year must be an integer between 1 and 4.');
  }

  // Phone Number (exact 10 digits)
  const cleanPhone =
    phone !== undefined && phone !== null ? String(phone).trim() : '';
  if (!cleanPhone) {
    errors.push('Phone number is required.');
  } else if (!PHONE_REGEX.test(cleanPhone)) {
    errors.push('Phone number must contain exactly 10 digits.');
  }

  // Status (optional -> defaults to "active"; accepts "Active"/"Inactive" case-insensitively)
  let cleanStatus = 'active';
  if (status !== undefined && status !== null && String(status).trim() !== '') {
    const normalizedStatus = String(status).trim().toLowerCase();
    if (!VALID_STATUSES.includes(normalizedStatus)) {
      errors.push('Status must be either "active" or "inactive".');
    } else {
      cleanStatus = normalizedStatus;
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: errors[0],
      errors,
    });
  }

  req.validatedStudent = {
    name: cleanName,
    registerNumber: cleanRegisterNumber,
    email: cleanEmail,
    department: cleanDepartment,
    year: numericYear,
    phone: cleanPhone,
    status: cleanStatus,
  };

  return next();
}
