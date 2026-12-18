import { validationResult } from 'express-validator';
import { ApiError } from '../lib/ApiError.js';

export const parseJsonFields = (fields = []) => (req, _res, next) => {
  fields.forEach((field) => {
    if (typeof req.body?.[field] !== 'string') return;
    try {
      req.body[field] = JSON.parse(req.body[field]);
    } catch {
      // Leave malformed values untouched so validators can report them.
    }
  });
  next();
};

export const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  const details = errors.array().map((error) => ({
    field: error.path || error.param,
    message: error.msg,
  }));
  return next(new ApiError(400, details[0].message, details));
};
