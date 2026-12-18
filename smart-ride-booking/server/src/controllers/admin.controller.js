import bcrypt from 'bcryptjs';
import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess, paginationMeta } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { users } from '../models/index.js';
import { adminStats } from '../services/stats.service.js';
import { sanitizeUser } from '../services/auth.service.js';
import { mailTemplates, sendMail } from '../lib/email.js';

export const dashboard = asyncHandler(async (_req, res) => {
  const stats = await adminStats();
  return sendSuccess(res, stats, 'Admin dashboard');
});

export const createOperator = asyncHandler(async (req, res) => {
  const { name, email, password, phone, companyName, licenseNumber } = req.body;
  const existing = await users.findOne({ email: email.toLowerCase() });
  if (existing) throw ApiError.conflict('Email is already registered');
  const operator = await users.create({
    name,
    email: email.toLowerCase(),
    password: await bcrypt.hash(password || 'Operator@123', 12),
    phone: phone || '',
    role: 'operator',
    isVerified: true,
    operatorInfo: { companyName: companyName || '', licenseNumber: licenseNumber || '' },
  });
  const welcome = mailTemplates.welcome(name);
  sendMail(email, welcome.subject, welcome.html).catch(() => {});
  return sendSuccess(res, sanitizeUser(operator), 'Operator created', 201);
});

export const listOperators = asyncHandler(async (req, res) => {
  const filter = { role: 'operator' };
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 100);
  const list = await users.find(filter, { sort: { createdAt: -1 }, skip: (page - 1) * limit, limit });
  const total = await users.countDocuments(filter);
  return sendSuccess(res, list.map(sanitizeUser), 'Operators', 200, paginationMeta(total, page, limit));
});
