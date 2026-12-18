import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { accessCookieOptions, refreshCookieOptions } from '../lib/token.js';
import {
  register,
  login,
  logout,
  refreshSession,
  requestPasswordReset,
  resetPassword,
  changePassword,
} from '../services/auth.service.js';

const setSessionCookies = (res, tokens) => {
  res.cookie('accessToken', tokens.accessToken, accessCookieOptions);
  res.cookie('refreshToken', tokens.refreshToken, refreshCookieOptions);
};

export const registerUser = asyncHandler(async (req, res) => {
  const session = await register(req.body);
  setSessionCookies(res, session);
  return sendSuccess(res, session, 'Account created successfully', 201);
});

export const loginUser = asyncHandler(async (req, res) => {
  const session = await login(req.body.email, req.body.password);
  setSessionCookies(res, session);
  return sendSuccess(res, session, 'Welcome back!');
});

export const logoutUser = asyncHandler(async (req, res) => {
  if (req.user) await logout(req.user._id);
  res.clearCookie('accessToken', accessCookieOptions);
  res.clearCookie('refreshToken', refreshCookieOptions);
  return sendSuccess(res, { loggedOut: true }, 'Logged out successfully');
});

export const refreshUser = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  if (!token) return res.status(401).json({ success: false, message: 'Refresh token is missing' });
  const session = await refreshSession(token);
  setSessionCookies(res, session);
  return sendSuccess(res, session, 'Session refreshed');
});

export const getMe = asyncHandler(async (req, res) =>
  sendSuccess(res, { user: req.user }, 'Current user'));

export const forgotPassword = asyncHandler(async (req, res) => {
  const result = await requestPasswordReset(req.body.email);
  return sendSuccess(res, result, 'If that email exists, a reset link has been sent');
});

export const resetUserPassword = asyncHandler(async (req, res) => {
  await resetPassword(req.body.token, req.body.password);
  return sendSuccess(res, { reset: true }, 'Password reset successfully. Please log in.');
});

export const updatePassword = asyncHandler(async (req, res) => {
  const result = await changePassword(req.user._id, req.body.currentPassword, req.body.newPassword);
  return sendSuccess(res, result, 'Password updated');
});
