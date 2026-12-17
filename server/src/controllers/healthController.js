import { getDatabaseStatus } from '../config/db.js';

/**
 * Health check controller for verifying API and MongoDB connectivity.
 */
export function getHealthStatus(req, res) {
  const db = getDatabaseStatus();
  res.status(200).json({
    success: true,
    message: 'PixelPatch Studio API is running',
    data: {
      status: 'ok',
      service: 'pixelpatch-studio-api',
      database: db.status,
      dbConnected: db.connected,
      timestamp: new Date().toISOString(),
    },
  });
}
