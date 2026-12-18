import { buses, rides, bookings, users } from '../models/index.js';
import { ApiError } from '../lib/ApiError.js';
import { getRideAvailability } from './seat.service.js';
import { paginationMeta } from '../lib/response.js';

const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const like = (value) => new RegExp(escapeRegex(value), 'i');

function dayRange(dateString) {
  const date = dateString ? new Date(`${dateString}T00:00:00.000Z`) : new Date();
  if (Number.isNaN(date.getTime())) throw ApiError.badRequest('Invalid date');
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);
  return { start, end };
}

async function decorate(rideList) {
  return Promise.all(
    rideList.map(async (ride) => ({
      ...ride,
      availability: await getRideAvailability(ride._id),
    })),
  );
}

function priceOf(result) {
  const prices = (result.availability?.seats || []).map((seat) => seat.price);
  return prices.length ? Math.min(...prices) : result.price;
}

export async function searchRides(query = {}) {
  const { from, to, date, sort = 'departure_asc', type, minPrice, maxPrice, minRating } = query;
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 12, 1), 50);

  const busFilter = { isActive: true };
  if (from) busFilter['route.from'] = like(from);
  if (to) busFilter['route.to'] = like(to);
  const matchedBuses = await buses.find(busFilter);
  if (!matchedBuses.length) {
    return { results: [], meta: paginationMeta(0, page, limit) };
  }

  const { start, end } = dayRange(date);
  const rideFilter = {
    bus: { $in: matchedBuses.map((bus) => String(bus._id)) },
    departure: { $gte: start, $lt: end },
    status: 'scheduled',
  };
  if (from) rideFilter.from = like(from);
  if (to) rideFilter.to = like(to);

  const rideList = await rides.find(rideFilter, {
    sort: { departure: 1 },
    populate: [
      { path: 'bus' },
      { path: 'operator', select: 'name avatar' },
    ],
  });

  let results = await decorate(rideList);

  if (type) results = results.filter((item) => item.bus?.busType === type);
  if (minRating) results = results.filter((item) => (item.bus?.rating?.average || 0) >= Number(minRating));
  if (minPrice) results = results.filter((item) => priceOf(item) >= Number(minPrice));
  if (maxPrice) results = results.filter((item) => priceOf(item) <= Number(maxPrice));

  const sorters = {
    price_asc: (a, b) => priceOf(a) - priceOf(b),
    price_desc: (a, b) => priceOf(b) - priceOf(a),
    departure_asc: (a, b) => new Date(a.departure) - new Date(b.departure),
    rating_desc: (a, b) => (b.bus?.rating?.average || 0) - (a.bus?.rating?.average || 0),
  };
  results.sort(sorters[sort] || sorters.departure_asc);

  const total = results.length;
  return {
    results: results.slice((page - 1) * limit, page * limit),
    meta: paginationMeta(total, page, limit),
  };
}

export async function getBusDetails(id) {
  const bus = await buses.findOne(
    { _id: id },
    { populate: [{ path: 'operator', select: 'name avatar phone' }] },
  );
  if (!bus) throw ApiError.notFound('Bus not found');

  const now = new Date();
  const schedule = await rides.find(
    { bus: String(bus._id), departure: { $gte: now }, status: 'scheduled' },
    { sort: { departure: 1 }, limit: 30 },
  );
  return { bus, schedule: await decorate(schedule) };
}

export async function getUpcomingRides(limit = 8) {
  const list = await rides.find(
    { departure: { $gte: new Date() }, status: 'scheduled' },
    { sort: { departure: 1 }, limit },
  );
  return decorate(list);
}

export async function getPopularRoutes() {
  const all = await buses.find({ isActive: true });
  const map = new Map();
  all.forEach((bus) => {
    const key = `${bus.route.from}|${bus.route.to}`;
    if (!map.has(key)) {
      map.set(key, {
        from: bus.route.from,
        to: bus.route.to,
        buses: 0,
        minPrice: bus.basePrice,
        image: bus.image || '',
      });
    }
    const route = map.get(key);
    route.buses += 1;
    route.minPrice = Math.min(route.minPrice, bus.basePrice);
    if (!route.image && bus.image) route.image = bus.image;
  });
  return [...map.values()].sort((a, b) => b.buses - a.buses).slice(0, 8);
}

export async function getHomeStats() {
  const [totalBuses, totalOperators, totalBookings, upcomingRides, completedBookings] = await Promise.all([
    buses.countDocuments({ isActive: true }),
    users.countDocuments({ role: 'operator', isActive: true }),
    bookings.countDocuments({}),
    rides.countDocuments({ departure: { $gte: new Date() }, status: 'scheduled' }),
    bookings.countDocuments({ status: 'confirmed' }),
  ]);
  return {
    buses: totalBuses,
    operators: totalOperators,
    bookings: totalBookings,
    rides: upcomingRides,
    happyTravellers: completedBookings + 1200,
  };
}
