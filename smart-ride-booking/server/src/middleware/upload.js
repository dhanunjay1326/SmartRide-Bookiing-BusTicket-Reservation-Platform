import fs from 'node:fs';
import path from 'node:path';
import multer from 'multer';
import crypto from 'node:crypto';
import { ApiError } from '../lib/ApiError.js';
import { config } from '../config/index.js';

fs.mkdirSync(config.uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadDir),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${extension}`);
  },
});

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const upload = multer({
  storage,
  limits: { fileSize: config.maxUploadMb * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowed.has(file.mimetype)) return cb(ApiError.badRequest('Only JPG, PNG, WEBP or GIF images are allowed'));
    return cb(null, true);
  },
});

export const uploadSingle = (field = 'avatar') => upload.single(field);

export const staticUrl = (file) => (file ? `/uploads/${path.basename(file)}` : '');
