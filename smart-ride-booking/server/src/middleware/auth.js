import { ApiError } from '../lib/ApiError.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { verifyAccessToken } from '../lib/token.js';
import { users } from '../models/index.js';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return req.cookies?.accessToken || null;
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw ApiError.unauthorized('Please log in to continue');

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized('Your session has expired. Please log in again');
  }

  const user = await users.findById(decoded.id, { select: '-password' });
  if (!user || !user.isActive) throw ApiError.unauthorized('Account is inactive or no longer exists');

  req.user = user;
  req.token = token;
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) return next(ApiError.unauthorized());
  if (!roles.includes(req.user.role)) return next(ApiError.forbidden('You are not allowed to perform this action'));
  return next();
};

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      req.user = await users.findById(decoded.id, { select: '-password' });
    } catch {
      req.user = null;
    }
  }
  next();
});
