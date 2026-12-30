import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { closeDatabasePool, testDatabaseConnection } from './config/db.js';
import studentRoutes from './routes/studentRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

// Load environment variables from .env
dotenv.config();

const PORT = Number(process.env.PORT) || 5000;
const app = express();

// Configure CORS for local development and deployed Vercel React frontend origins
const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/+$/, '');
const isProduction = process.env.NODE_ENV === 'production';

const defaultDevOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
];

const configuredOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set([
  ...configuredOrigins,
  ...(isProduction ? [] : defaultDevOrigins),
]);

// Allow StudentHub Vercel production and preview deployment URLs
const vercelOriginPattern = /^https:\/\/studenthub[a-z0-9-]*\.vercel\.app$/i;

const corsOptions = {
  origin: (origin, callback) => {
    // Allow tools without an Origin header (Postman, curl, server-to-server)
    if (!origin) {
      return callback(null, true);
    }
    const normalized = normalizeOrigin(origin);
    if (allowedOrigins.has(normalized) || vercelOriginPattern.test(normalized)) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Parse incoming JSON request payloads
app.use(express.json({ limit: '1mb' }));

// Health-check endpoint
app.get('/api/health', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'StudentHub API is running',
  });
});

// Student CRUD, search, and filtering routes
app.use('/api/students', studentRoutes);

// 404 handler for unknown endpoints
app.use(notFound);

// Centralized error handler
app.use(errorHandler);

/**
 * Starts the HTTP server and checks MySQL connectivity.
 */
async function startServer() {
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log('==============================================');
    console.log('  StudentHub Backend REST API');
    console.log(`  Listening on port: ${PORT}`);
    console.log('  Health endpoint:   /api/health');
    console.log('==============================================');
  });

  // Verify MySQL database connection on startup
  try {
    await testDatabaseConnection();
    console.log(
      `[MySQL] Connected successfully to database "${process.env.DB_NAME || 'studenthub_db'}"`
    );
  } catch (error) {
    console.error(
      `[MySQL] Connection failed (${error.code || 'UNKNOWN_ERROR'}).`
    );
    console.error(
      '[MySQL] Update DB_PASSWORD and database settings in your .env file and ensure MySQL is running.'
    );
  }

  // Graceful shutdown handler for SIGINT (Ctrl+C) and SIGTERM
  const shutdown = (signal) => {
    console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await closeDatabasePool();
        console.log('[MySQL] Connection pool closed.');
      } catch (poolError) {
        console.error('[MySQL] Error closing pool:', poolError.message);
      }
      console.log('[Server] Shutdown complete.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

// Start the server only when executed directly (not when imported by automated tests)
const currentFile = path.resolve(fileURLToPath(import.meta.url));
const entryFile = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (currentFile === entryFile) {
  startServer();
}

export default app;
