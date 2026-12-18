import mongoose from 'mongoose';
import multer from 'multer';
import { ApiError } from '../lib/ApiError.js';
import { config } from '../config/index.js';

const mongooseError = (error) => {
  if (error instanceof mongoose.Error.ValidationError) {
    const details = Object.values(error.errors).map((item) => ({ field: item.path, message: item.message }));
    return new ApiError(400, details[0].message, details);
  }
  if (error instanceof mongoose.Error.CastError) {
    return ApiError.badRequest(`Invalid value for ${error.path}`);
  }
  if (error.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0] || 'value';
    return ApiError.conflict(`${field} is already in use`);
  }
  return null;
};

export function notFoundHandler(req, _res, next) {
  next(new ApiError(404, `Cannot ${req.method} ${req.originalUrl}`));
}

export function errorHandler(error, _req, res, _next) {
  let normalized = error;

  if (error instanceof ApiError) normalized = error;
  else if (error instanceof multer.MulterError) {
    normalized = ApiError.badRequest(error.code === 'LIMIT_FILE_SIZE' ? 'File is too large' : error.message);
  } else {
    normalized = mongooseError(error) || ApiError.internal();
  }

  if (normalized.statusCode >= 500 && !config.isProd) console.error('[error]', error);

  return res.status(normalized.statusCode || 500).json({
    success: false,
    message: normalized.message,
    ...(normalized.details ? { details: normalized.details } : {}),
    ...(!config.isProd && normalized.statusCode >= 500 ? { stack: error.stack } : {}),
  });
}
