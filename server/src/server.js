import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

async function startServer() {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      console.info(`[server] PixelPatch Studio API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[server] Failed to start:', error);
    process.exit(1);
  }
}

startServer();
