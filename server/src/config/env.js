import dotenv from 'dotenv';

dotenv.config();

const maxUploadMb = Number(process.env.MAX_UPLOAD_SIZE_MB) || 10;

export const env = {
  port: Number(process.env.PORT) || 5050,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/pixelpatch_studio',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  maxUploadBytes: maxUploadMb * 1024 * 1024,
};
