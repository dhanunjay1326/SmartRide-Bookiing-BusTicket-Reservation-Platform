import bcrypt from 'bcryptjs';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess, paginationMeta } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { users } from '../models/index.js';
import { staticUrl } from '../middleware/upload.js';
import { sanitizeUser } from '../services/auth.service.js';

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  ['name', 'phone', 'avatar'].forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  if (req.body.city !== undefined) updates['address.city'] = req.body.city;
  if (req.body.street !== undefined) updates['address.street'] = req.body.street;
  if (req.body.state !== undefined) updates['address.state'] = req.body.state;
  if (req.body.pincode !== undefined) updates['address.pincode'] = req.body.pincode;
  if (req.body.companyName !== undefined) updates['operatorInfo.companyName'] = req.body.companyName;
  if (req.body.licenseNumber !== undefined) updates['operatorInfo.licenseNumber'] = req.body.licenseNumber;
  if (req.file) updates.avatar = staticUrl(req.file.filename);
  const user = await users.updateById(req.user._id, updates);
  return sendSuccess(res, sanitizeUser(user), 'Profile updated');
});

export const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role && req.query.role !== 'all') filter.role = req.query.role;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 100);
  const list = await users.find(filter, { sort: { createdAt: -1 }, skip: (page - 1) * limit, limit });
  const total = await users.countDocuments(filter);
  return sendSuccess(res, list.map(sanitizeUser), 'Users', 200, paginationMeta(total, page, limit));
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await users.findById(req.params.id);
  if (!user) throw ApiError.notFound('User not found');
  return sendSuccess(res, sanitizeUser(user), 'User');
});

export const updateUser = asyncHandler(async (req, res) => {
  const allowed = ['name', 'phone', 'role', 'isActive', 'isVerified'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  if (req.body.password) updates.password = await bcrypt.hash(req.body.password, 12);
  const user = await users.updateById(req.params.id, updates);
  if (!user) throw ApiError.notFound('User not found');
  return sendSuccess(res, sanitizeUser(user), 'User updated');
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) throw ApiError.badRequest('You cannot delete your own account');
  const removed = await users.deleteById(req.params.id);
  if (!removed) throw ApiError.notFound('User not found');
  return sendSuccess(res, { deleted: true }, 'User deleted');
});
