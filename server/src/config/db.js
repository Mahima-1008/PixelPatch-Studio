import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB using Mongoose when MONGODB_URI is configured.
 * Skips connection gracefully in Phase 1 if no URI is provided.
 */
export async function connectDatabase() {
  if (!env.mongoUri) {
    console.info('[db] MONGODB_URI not set. Skipping database connection in Phase 1.');
    return null;
  }

  const connection = await mongoose.connect(env.mongoUri);
  console.info(`[db] Connected to MongoDB: ${connection.connection.host}`);
  return connection;
}
