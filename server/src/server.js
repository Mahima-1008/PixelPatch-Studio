import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

let serverInstance = null;

async function startServer() {
  try {
    await connectDatabase();
    serverInstance = app.listen(env.port, () => {
      console.info(`[server] PixelPatch Studio API listening on http://localhost:${env.port}`);
    });
    serverInstance.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(
          `[server] Port ${env.port} is already in use. Stop the other process or set a different PORT in server/.env.`
        );
      } else {
        console.error('[server] Server error:', error.message);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error('[server] Failed to start:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.info(`[server] Received ${signal}. Shutting down gracefully...`);
  if (serverInstance) {
    serverInstance.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
