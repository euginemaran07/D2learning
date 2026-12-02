import path from 'node:path';
import multer from 'multer';
import { BadRequestError } from '../utils/errors';

const ALLOWED_EXTENSIONS = new Set([
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
  '.txt',
  '.md',
  '.csv',
  '.json',
  '.zip',
  '.ipynb',
  '.py',
  '.ts',
  '.tsx',
]);

const ALLOWED_MIME_PREFIXES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
  'text/',
  'application/json',
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
];

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeOk = ALLOWED_MIME_PREFIXES.some((prefix) =>
      file.mimetype.toLowerCase().startsWith(prefix)
    );
    if (!ALLOWED_EXTENSIONS.has(ext) || !mimeOk) {
      cb(
        new BadRequestError(
          `Unsupported file type (${ext || file.mimetype}). Allowed: PDF, images, text, CSV, JSON, IPYNB, ZIP.`
        )
      );
      return;
    }
    cb(null, true);
  },
});
