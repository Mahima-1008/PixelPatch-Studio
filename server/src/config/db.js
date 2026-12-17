import mongoose from 'mongoose';
import { env } from './env.js';

const READY_STATE_LABELS = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

/**
 * Connect to MongoDB using Mongoose with connection event handling and
 * credential-safe logging.
 */
export async function connectDatabase() {
  if (!env.mongoUri) {
    throw new Error('MONGODB_URI is not configured in environment variables.');
  }

  if (!listenersRegistered) {
    listenersRegistered = true;
    mongoose.connection.on('connected', () => {
      console.info(`[db] MongoDB connected (${mongoose.connection.host})`);
    });
    mongoose.connection.on('disconnected', () => {
      console.warn('[db] MongoDB disconnected.');
    });
    mongoose.connection.on('error', (err) => {
      console.error('[db] MongoDB connection error:', err.message);
    });
  }

  const connection = await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return connection;
}

/**
 * Gracefully close the MongoDB connection on server shutdown.
 */
export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Return current database connectivity status for health checks.
 */
export function getDatabaseStatus() {
  const state = mongoose.connection.readyState;
  return {
    status: READY_STATE_LABELS[state] || 'unknown',
    connected: state === 1,
  };
}
