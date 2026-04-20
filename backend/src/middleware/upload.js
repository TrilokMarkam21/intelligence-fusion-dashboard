import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

const uploadRoot = path.resolve('uploads');
const tmpDir = path.join(uploadRoot, 'tmp');

fs.mkdirSync(tmpDir, { recursive: true });

const allowedMimeTypes = new Set([
  'text/csv',
  'application/csv',
  'application/json',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/jpg'
]);

const allowedExtensions = new Set(['.csv', '.json', '.xlsx', '.jpg', '.jpeg']);

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, tmpDir),
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${crypto.randomUUID()}${extension}`);
  }
});

export const upload = multer({
  storage,
  limits: {
    fileSize: env.maxUploadMb * 1024 * 1024,
    files: 12
  },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedMimeTypes.has(file.mimetype) || allowedExtensions.has(extension)) {
      callback(null, true);
      return;
    }

    callback(new HttpError(415, `Unsupported file type for ${file.originalname}`));
  }
});

