import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';

export const storageRoot = path.resolve(process.env.STORAGE_DIR || 'storage');
const stagingRoot = path.join(storageRoot, 'staging');
fs.mkdirSync(stagingRoot, { recursive: true });

const maxBytes = Math.max(1, Number(process.env.MAX_UPLOAD_MB || 80)) * 1024 * 1024;
const allowedTypes = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/tiff',
  'image/heic', 'image/heif',
]);

export const photoUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, callback) => callback(null, stagingRoot),
    filename: (_req, file, callback) => callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: maxBytes, files: 100 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error(`Unsupported image format: ${file.mimetype || 'unknown'}. Use JPG, PNG, WebP, AVIF or TIFF.`);
      error.status = 415;
      return callback(error);
    }
    callback(null, true);
  },
});

export const selfieUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.min(maxBytes, 15 * 1024 * 1024), files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!allowedTypes.has(file.mimetype)) {
      const error = new Error('Please provide a JPG, PNG, WebP, AVIF or TIFF image.');
      error.status = 415;
      return callback(error);
    }
    callback(null, true);
  },
});
