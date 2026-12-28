const DB_CONNECTION_ERROR_CODES = new Set([
  'ECONNREFUSED',
  'ER_ACCESS_DENIED_ERROR',
  'ER_BAD_DB_ERROR',
  'PROTOCOL_CONNECTION_LOST',
  'ENOTFOUND',
  'ETIMEDOUT',
]);

/**
 * Centralized Express error-handling middleware.
 * Ensures sensitive details (passwords, SQL dumps, stack traces) are never exposed.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Handle malformed JSON request bodies sent by the client
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON syntax in request body.',
    });
  }

  // Handle custom application errors with an explicit HTTP status code
  if (err.statusCode) {
    return res.status(err.statusCode).json({
      success: false,
      message: err.message,
    });
  }

  // Handle MySQL unique constraint violations (race-condition safety net)
  if (err.code === 'ER_DUP_ENTRY') {
    const sqlMessage = String(err.sqlMessage || '').toLowerCase();
    let message = 'A student with this register number or email already exists.';

    if (sqlMessage.includes('registernumber')) {
      message = 'A student with this register number already exists.';
    } else if (sqlMessage.includes('email')) {
      message = 'A student with this email address already exists.';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Handle MySQL CHECK constraint violations
  if (err.code === 'ER_CHECK_CONSTRAINT_VIOLATED') {
    return res.status(400).json({
      success: false,
      message: 'One or more student fields violate database validation rules.',
    });
  }

  // Handle MySQL connection / configuration issues safely
  if (DB_CONNECTION_ERROR_CODES.has(err.code)) {
    console.error(`[Database Error] Code: ${err.code}`);
    return res.status(500).json({
      success: false,
      message: 'Unable to connect to the database. Please check server configuration.',
    });
  }

  // Log unexpected errors server-side only
  console.error('[Server Error]', err.message);

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
}
