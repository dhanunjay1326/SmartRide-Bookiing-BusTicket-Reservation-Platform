import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess, paginationMeta } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { buses, rides } from '../models/index.js';
import { staticUrl } from '../middleware/upload.js';
import {
  searchRides,
  getBusDetails,
  getPopularRoutes,
  getHomeStats,
} from '../services/search.service.js';

export const search = asyncHandler(async (req, res) => {
  const result = await searchRides(req.query);
  return sendSuccess(res, result.results, 'Search results', 200, result.meta);
});

export const details = asyncHandler(async (req, res) => {
  const result = await getBusDetails(req.params.id);
  return sendSuccess(res, result, 'Bus details');
});

export const popularRoutes = asyncHandler(async (_req, res) => {
  return sendSuccess(res, await getPopularRoutes(), 'Popular routes');
});

export const homeStats = asyncHandler(async (_req, res) => {
  return sendSuccess(res, await getHomeStats(), 'Platform stats');
});

export const featuredBuses = asyncHandler(async (_req, res) => {
  const [list, stats] = await Promise.all([
    buses.find({ isActive: true }, { sort: { 'rating.average': -1 }, limit: 6 }),
    getHomeStats(),
  ]);
  return sendSuccess(res, { buses: list, stats }, 'Featured buses');
});

const parseJson = (value, fallback) => {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'string') {
    try { return JSON.parse(value); } catch { return fallback; }
  }
  return value;
};

const buildBusPayload = (body, user) => {
  const route = parseJson(body.route, {});
  return {
    name: body.name,
    registrationNumber: String(body.registrationNumber).toUpperCase(),
    busType: body.busType || 'AC Seater',
    capacity: Number(body.capacity),
    basePrice: Number(body.basePrice),
    amenities: parseJson(body.amenities, []),
    route: {
      from: route.from,
      to: route.to,
      fromCity: route.fromCity || route.from,
      toCity: route.toCity || route.to,
      distanceKm: Number(route.distanceKm) || 0,
    },
    stops: parseJson(body.stops, []),
    operator: user.role === 'operator'
      ? String(user._id)
      : (typeof body.operator === 'string' && !body.operator.startsWith('{')) ? body.operator : String(user._id),
    isActive: body.isActive !== 'false' && body.isActive !== false,
  };
};

export const listBuses = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.operatorId) filter.operator = req.query.operatorId;
  if (req.query.isActive !== undefined) filter.isActive = req.query.isActive === 'true';
  if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 100);
  const list = await buses.find(filter, {
    sort: { createdAt: -1 },
    skip: (page - 1) * limit,
    limit,
    populate: [{ path: 'operator', select: 'name email' }],
  });
  const total = await buses.countDocuments(filter);
  return sendSuccess(res, list, 'Buses', 200, paginationMeta(total, page, limit));
});

export const getBus = asyncHandler(async (req, res) => {
  const bus = await buses.findById(req.params.id, { populate: [{ path: 'operator', select: 'name email' }] });
  if (!bus) throw ApiError.notFound('Bus not found');
  return sendSuccess(res, bus, 'Bus');
});

export const createBus = asyncHandler(async (req, res) => {
  const payload = buildBusPayload(req.body, req.user);
  if (req.user.role === 'operator') payload.operator = String(req.user._id);
  if (req.file) payload.image = staticUrl(req.file.filename);
  const bus = await buses.create(payload);
  return sendSuccess(res, bus, 'Bus created', 201);
});

export const updateBus = asyncHandler(async (req, res) => {
  const bus = await buses.findById(req.params.id);
  if (!bus) throw ApiError.notFound('Bus not found');
  if (req.user.role === 'operator' && String(bus.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only edit your own buses');
  }
  const payload = buildBusPayload({ ...bus, ...req.body }, req.user);
  if (req.file) payload.image = staticUrl(req.file.filename);
  const updated = await buses.updateById(req.params.id, payload);
  return sendSuccess(res, updated, 'Bus updated');
});

export const deleteBus = asyncHandler(async (req, res) => {
  const bus = await buses.findById(req.params.id);
  if (!bus) throw ApiError.notFound('Bus not found');
  if (req.user.role === 'operator' && String(bus.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only delete your own buses');
  }
  await rides.updateMany({ bus: String(bus._id) }, { status: 'cancelled' });
  await buses.deleteById(req.params.id);
  return sendSuccess(res, { deleted: true }, 'Bus deleted');
});

export const toggleBus = asyncHandler(async (req, res) => {
  const bus = await buses.findById(req.params.id);
  if (!bus) throw ApiError.notFound('Bus not found');
  if (req.user.role === 'operator' && String(bus.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('Not your bus');
  }
  const updated = await buses.updateById(req.params.id, { isActive: !bus.isActive });
  return sendSuccess(res, updated, bus.isActive ? 'Bus deactivated' : 'Bus activated');
});
