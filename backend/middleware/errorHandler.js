/**
 * Centralized Express error-handling middleware.
 * Ensures sensitive details (passwords, file paths, stack traces) are never exposed.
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

  const errorMessage = String(err.message || '');
  const lowerMessage = errorMessage.toLowerCase();

  // Handle SQLite UNIQUE constraint violations (race-condition safety net)
  if (lowerMessage.includes('unique constraint failed')) {
    let message = 'A student with this register number or email already exists.';

    if (lowerMessage.includes('registernumber')) {
      message = 'A student with this register number already exists.';
    } else if (lowerMessage.includes('email')) {
      message = 'A student with this email address already exists.';
    }

    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Handle SQLite CHECK constraint violations
  if (lowerMessage.includes('check constraint failed')) {
    return res.status(400).json({
      success: false,
      message: 'One or more student fields violate database validation rules.',
    });
  }

  // Handle SQLite file/IO errors safely
  if (
    lowerMessage.includes('sqlite') ||
    err.code === 'EACCES' ||
    err.code === 'ENOSPC' ||
    err.code === 'EROFS'
  ) {
    console.error('[Database Error]', err.code || errorMessage);
    return res.status(500).json({
      success: false,
      message: 'Unable to access the database. Please check server configuration.',
    });
  }

  // Log unexpected errors server-side only
  console.error('[Server Error]', errorMessage);

  return res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
}
