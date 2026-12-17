import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from './errorMiddleware.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_ROOT = path.resolve(__dirname, '../../uploads');
export const ORIGINALS_DIR = path.join(UPLOADS_ROOT, 'originals');
export const EXPORTS_DIR = path.join(UPLOADS_ROOT, 'exports');

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);

function ensureDirectoryExists(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function createDiskStorage(targetDir) {
  ensureDirectoryExists(targetDir);

  return multer.diskStorage({
    destination(_req, _file, cb) {
      ensureDirectoryExists(targetDir);
      cb(null, targetDir);
    },
    filename(_req, file, cb) {
      const rawExt = path.extname(path.basename(file.originalname || '')).toLowerCase();
      const safeExt = ALLOWED_EXTENSIONS.has(rawExt)
        ? rawExt
        : MIME_TO_EXT[file.mimetype] || '.png';
      const uniqueName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${safeExt}`;
      cb(null, uniqueName);
    },
  });
}

function imageFileFilter(_req, file, cb) {
  const ext = path.extname(path.basename(file.originalname || '')).toLowerCase();
  const mimeValid = ALLOWED_MIME_TYPES.has(file.mimetype);
  const extValid = ALLOWED_EXTENSIONS.has(ext) || !ext;

  if (!mimeValid || !extValid) {
    cb(
      new AppError(
        'Unsupported image format. Only JPG, JPEG, PNG, and WebP files are allowed.',
        400
      )
    );
    return;
  }

  cb(null, true);
}

export const uploadOriginalMiddleware = multer({
  storage: createDiskStorage(ORIGINALS_DIR),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.maxUploadBytes,
    files: 1,
  },
}).single('image');

export const uploadExportMiddleware = multer({
  storage: createDiskStorage(EXPORTS_DIR),
  fileFilter: imageFileFilter,
  limits: {
    fileSize: env.maxUploadBytes,
    files: 1,
  },
}).single('image');
