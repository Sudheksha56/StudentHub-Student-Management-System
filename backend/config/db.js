import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load environment variables from .env before creating the connection pool
dotenv.config();

const host = process.env.DB_HOST || 'localhost';
const isLocalHost = host === 'localhost' || host === '127.0.0.1';
const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

const dbConfig = {
  host,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'studenthub_db',
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // Required by mysql2 when connecting to local MySQL 8.0 (caching_sha2_password) without TLS
  allowPublicKeyRetrieval: isLocalHost,
  // Enable SSL when connecting to hosted production MySQL providers (set DB_SSL=true)
  ...(useSsl
    ? {
        ssl: {
          rejectUnauthorized:
            String(process.env.DB_SSL_REJECT_UNAUTHORIZED || 'true').toLowerCase() !==
            'false',
        },
      }
    : {}),
};

// Reusable MySQL connection pool shared across all models
const pool = mysql.createPool(dbConfig);

/**
 * Verifies that the API can connect to the configured MySQL database.
 */
export async function testDatabaseConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    return true;
  } finally {
    // Always return the connection back to the pool
    connection.release();
  }
}

/**
 * Closes all active connections in the pool during graceful shutdown.
 */
export async function closeDatabasePool() {
  await pool.end();
}

export default pool;
