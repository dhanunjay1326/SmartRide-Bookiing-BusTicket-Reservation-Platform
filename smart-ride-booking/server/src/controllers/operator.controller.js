import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { operatorStats } from '../services/stats.service.js';

export const dashboard = asyncHandler(async (req, res) => {
  const stats = await operatorStats(req.user._id);
  return sendSuccess(res, stats, 'Operator dashboard');
});
