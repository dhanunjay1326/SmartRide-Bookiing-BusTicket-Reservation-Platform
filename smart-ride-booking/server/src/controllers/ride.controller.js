import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess, paginationMeta } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { rides, buses } from '../models/index.js';
import { getAvailabilityForRide } from '../services/booking.service.js';
import { getUpcomingRides } from '../services/search.service.js';

export const availability = asyncHandler(async (req, res) => {
  const result = await getAvailabilityForRide(req.params.id);
  return sendSuccess(res, result, 'Seat availability');
});

export const upcoming = asyncHandler(async (req, res) => {
  const result = await getUpcomingRides(Number(req.query.limit) || 8);
  return sendSuccess(res, result, 'Upcoming rides');
});

export function generateSeats(capacity, basePrice) {
  const seats = [];
  for (let number = 1; number <= capacity; number += 1) {
    const isUpper = number % 2 === 0;
    seats.push({
      number: String(number),
      type: isUpper ? 'upper' : 'lower',
      price: Number(basePrice) + (isUpper ? 50 : 0),
      row: Math.ceil(number / 3),
      column: ['A', 'B', 'C'][(number - 1) % 3],
    });
  }
  return seats;
}

const buildRidePayload = (body, bus) => ({
  bus: String(bus._id),
  operator: String(bus.operator),
  from: body.from || bus.route.from,
  to: body.to || bus.route.to,
  departure: new Date(body.departure),
  arrival: new Date(body.arrival),
  durationMinutes: Math.max(
    1,
    Math.round((new Date(body.arrival) - new Date(body.departure)) / 60_000),
  ),
  price: Number(body.price),
  boardingPoint: body.boardingPoint || bus.route.from,
  droppingPoint: body.droppingPoint || bus.route.to,
  stops: body.stops || [],
  totalSeats: Number(body.capacity || bus.capacity),
  seats: generateSeats(Number(body.capacity || bus.capacity), Number(body.price)),
  status: body.status || 'scheduled',
});

export const listRides = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.busId) filter.bus = req.query.busId;
  if (req.query.operatorId) filter.operator = req.query.operatorId;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.upcoming === 'true') filter.departure = { $gte: new Date() };
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 100);
  const list = await rides.find(filter, {
    sort: { departure: 1 },
    skip: (page - 1) * limit,
    limit,
    populate: [{ path: 'bus', select: 'name registrationNumber busType image route' }],
  });
  const total = await rides.countDocuments(filter);
  return sendSuccess(res, list, 'Rides', 200, paginationMeta(total, page, limit));
});

export const getRide = asyncHandler(async (req, res) => {
  const ride = await rides.findById(req.params.id, {
    populate: [{ path: 'bus' }],
  });
  if (!ride) throw ApiError.notFound('Ride not found');
  return sendSuccess(res, { ride, availability: await getAvailabilityForRide(req.params.id) }, 'Ride');
});

async function resolveBus(req) {
  const bus = await buses.findById(req.body.busId);
  if (!bus) throw ApiError.notFound('Bus not found');
  if (req.user.role === 'operator' && String(bus.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only schedule rides for your own buses');
  }
  return bus;
}

export const createRide = asyncHandler(async (req, res) => {
  const bus = await resolveBus(req);
  if (new Date(req.body.arrival) <= new Date(req.body.departure)) {
    throw ApiError.badRequest('Arrival must be after departure');
  }
  const ride = await rides.create(buildRidePayload(req.body, bus));
  return sendSuccess(res, ride, 'Ride scheduled', 201);
});

export const updateRide = asyncHandler(async (req, res) => {
  const ride = await rides.findById(req.params.id);
  if (!ride) throw ApiError.notFound('Ride not found');
  if (req.user.role === 'operator' && String(ride.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('Not your ride');
  }
  const bus = await buses.findById(ride.bus);
  const merged = { ...ride, ...req.body };
  const payload = buildRidePayload(merged, bus || { _id: ride.bus, operator: ride.operator, capacity: ride.totalSeats, route: {} });
  const updated = await rides.updateById(req.params.id, payload);
  return sendSuccess(res, updated, 'Ride updated');
});

export const updateRideStatus = asyncHandler(async (req, res) => {
  const ride = await rides.findById(req.params.id);
  if (!ride) throw ApiError.notFound('Ride not found');
  if (req.user.role === 'operator' && String(ride.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('Not your ride');
  }
  if (!['scheduled', 'cancelled', 'completed'].includes(req.body.status)) {
    throw ApiError.badRequest('Invalid status');
  }
  const updated = await rides.updateById(req.params.id, { status: req.body.status });
  return sendSuccess(res, updated, 'Ride status updated');
});

export const deleteRide = asyncHandler(async (req, res) => {
  const ride = await rides.findById(req.params.id);
  if (!ride) throw ApiError.notFound('Ride not found');
  if (req.user.role === 'operator' && String(ride.operator) !== String(req.user._id)) {
    throw ApiError.forbidden('Not your ride');
  }
  await rides.deleteById(req.params.id);
  return sendSuccess(res, { deleted: true }, 'Ride deleted');
});
