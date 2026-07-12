import app from './app.js';
import config from './config/env.js';
import prisma from './db/prisma.js';

const PORT = config.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`🚀 Server running in [${config.NODE_ENV}] mode`);
  console.log(`📡 Local Access: http://localhost:${PORT}`);
  console.log(`========================================`);
});

// Handle uncaught exceptions globally
process.on('uncaughtException', (error) => {
  console.error('CRITICAL: Uncaught Exception detected:', error);
  shutdown(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('CRITICAL: Unhandled Promise Rejection at:', promise, 'reason:', reason);
  shutdown(1);
});

// Capture termination signals for graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received. Commencing graceful shutdown...');
  shutdown(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT (Ctrl+C) signal received. Commencing graceful shutdown...');
  shutdown(0);
});

/**
 * Handles cleaning up open TCP connections and database connections prior to termination.
 */
async function shutdown(code = 0) {
  console.log('Closing server socket connections...');
  server.close(async (err) => {
    if (err) {
      console.error('Error closing HTTP server sockets:', err);
    }
    
    console.log('Disconnecting database clients...');
    try {
      await prisma.$disconnect();
      console.log('Database client disconnected successfully.');
    } catch (dbErr) {
      console.error('Error disconnecting database client:', dbErr);
    }
    
    console.log(`Process exiting with code ${code}.`);
    process.exit(code);
  });

  // Force close after 10s if graceful shutdown hangs
  setTimeout(() => {
    console.error('Forceful shutdown triggered after timeout.');
    process.exit(1);
  }, 10000).unref();
}
