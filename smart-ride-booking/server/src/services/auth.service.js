import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { ApiError } from '../lib/ApiError.js';
import { users } from '../models/index.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken, hashToken } from '../lib/token.js';
import { mailTemplates, sendMail } from '../lib/email.js';

export function sanitizeUser(user = {}) {
  const {
    password,
    refreshTokenHash,
    passwordResetToken,
    passwordResetExpires,
    ...safe
  } = user;
  return safe;
}

export async function issueTokens(user) {
  const payload = { id: String(user._id), role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await users.updateById(user._id, { refreshTokenHash: await bcrypt.hash(refreshToken, 8) });
  return { accessToken, refreshToken };
}

export async function register(data) {
  const existing = await users.findOne({ email: data.email.toLowerCase() });
  if (existing) throw ApiError.conflict('An account with this email already exists');

  const password = await bcrypt.hash(data.password, 12);
  const user = await users.create({
    name: data.name,
    email: data.email.toLowerCase(),
    password,
    phone: data.phone || '',
    role: data.role || 'customer',
    address: { city: data.city || '' },
    operatorInfo: {
      companyName: data.companyName || '',
      licenseNumber: data.licenseNumber || '',
    },
  });

  const tokens = await issueTokens(user);
  const welcome = mailTemplates.welcome(user.name);
  sendMail(user.email, welcome.subject, welcome.html).catch(() => {});
  return { user: sanitizeUser(user), ...tokens };
}

export async function login(email, password) {
  const user = await users.findOne({ email: email.toLowerCase() }, { select: '+password' });
  if (!user) throw ApiError.unauthorized('Invalid email or password');
  if (!user.isActive) throw ApiError.forbidden('This account has been deactivated');

  const matches = await bcrypt.compare(password, user.password);
  if (!matches) throw ApiError.unauthorized('Invalid email or password');

  const tokens = await issueTokens(user);
  return { user: sanitizeUser(user), ...tokens };
}

export async function refreshSession(token) {
  let decoded;
  try {
    decoded = verifyRefreshToken(token);
  } catch {
    throw ApiError.unauthorized('Refresh token is invalid or expired');
  }
  const user = await users.findById(decoded.id, { select: '+password' });
  if (!user || !user.isActive) throw ApiError.unauthorized('Account not found');

  const valid = user.refreshTokenHash && (await bcrypt.compare(token, user.refreshTokenHash));
  if (!valid) throw ApiError.unauthorized('Session is no longer valid. Please log in again');

  const tokens = await issueTokens(user);
  return { user: sanitizeUser(user), ...tokens };
}

export async function logout(userId) {
  await users.updateById(userId, { refreshTokenHash: '' });
}

export async function requestPasswordReset(email) {
  const user = await users.findOne({ email: email.toLowerCase() });
  if (!user) return { sent: true }; // avoid account enumeration
  const token = crypto.randomBytes(24).toString('hex');
  await users.updateById(user._id, {
    passwordResetToken: hashToken(token),
    passwordResetExpires: new Date(Date.now() + 20 * 60 * 1000),
  });
  const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
  const template = mailTemplates.passwordReset(user.name, link);
  sendMail(user.email, template.subject, template.html).catch(() => {});
  return { sent: true, ...(process.env.NODE_ENV !== 'production' ? { devToken: token } : {}) };
}

export async function resetPassword(token, password) {
  const hashed = hashToken(token);
  const user = await users.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: new Date() },
  }, { select: '+password' });
  if (!user) throw ApiError.badRequest('Reset link is invalid or has expired');
  await users.updateById(user._id, {
    password: await bcrypt.hash(password, 12),
    passwordResetToken: '',
    passwordResetExpires: null,
    refreshTokenHash: '',
  });
  return { reset: true };
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = await users.findById(userId, { select: '+password' });
  if (!user || !(await bcrypt.compare(currentPassword, user.password))) {
    throw ApiError.badRequest('Current password is incorrect');
  }
  await users.updateById(userId, { password: await bcrypt.hash(newPassword, 12) });
  return { changed: true };
}
