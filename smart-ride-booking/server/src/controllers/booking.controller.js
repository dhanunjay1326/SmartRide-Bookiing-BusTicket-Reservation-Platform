import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { bookings, buses, rides, users } from '../models/index.js';
import {
  createBooking,
  getMyBookings,
  getAllBookings,
  getBookingForUser,
  cancelBooking,
  calculateFare,
  getAvailabilityForRide,
} from '../services/booking.service.js';
import { acquireLocks, releaseLocks } from '../lib/seatLock.js';
import { broadcastSeatUpdate } from '../socket/index.js';
import { generateTicketPdf } from '../lib/pdf.js';

export const create = asyncHandler(async (req, res) => {
  const booking = await createBooking(req.user._id, req.body);
  return sendSuccess(res, booking, 'Seats reserved. Complete payment to confirm.', 201);
});

export const mine = asyncHandler(async (req, res) => {
  const result = await getMyBookings(req.user._id, req.query);
  return sendSuccess(res, result.results, 'Your bookings', 200, result.meta);
});

export const all = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'operator' ? { ...req.query, operatorId: String(req.user._id) } : req.query;
  const result = await getAllBookings(filter);
  return sendSuccess(res, result.results, 'Bookings', 200, result.meta);
});

export const getOne = asyncHandler(async (req, res) => {
  const booking = await getBookingForUser(req.params.id, req.user);
  return sendSuccess(res, booking, 'Booking details');
});

export const cancel = asyncHandler(async (req, res) => {
  const result = await cancelBooking(req.params.id, req.user, req.body?.reason || '');
  return sendSuccess(res, result, 'Booking cancelled. Refund initiated if eligible.');
});

export const quote = asyncHandler(async (req, res) => {
  const seats = req.body.seats || [];
  const result = calculateFare(seats, req.body.couponCode || '');
  return sendSuccess(res, result, 'Fare quote');
});

export const availability = asyncHandler(async (req, res) => {
  const result = await getAvailabilityForRide(req.params.id);
  return sendSuccess(res, result, 'Seat availability');
});

export const acquireSeatLocks = asyncHandler(async (req, res) => {
  const { rideId, seats = [] } = req.body;
  const numbers = seats.map((seat) => String(seat).toUpperCase());
  if (!numbers.length || numbers.length > 10) throw ApiError.badRequest('Select 1 to 10 seats');
  const ride = await rides.findById(rideId);
  if (!ride) throw ApiError.notFound('Ride not found');
  const result = acquireLocks(rideId, numbers, req.user._id, req.socketId || '');
  if (result.rejected.length) {
    await broadcastSeatUpdate(rideId);
    throw ApiError.conflict(`Seats ${result.rejected.join(', ')} were just reserved by someone else`);
  }
  await broadcastSeatUpdate(rideId);
  return sendSuccess(res, { ...result, expiresAt: new Date(result.expiresAt).toISOString() }, 'Seats held for 8 minutes');
});

export const releaseSeatLocks = asyncHandler(async (req, res) => {
  const { rideId, seats = [] } = req.body;
  const released = releaseLocks(rideId, seats.map(String), req.user._id);
  await broadcastSeatUpdate(rideId);
  return sendSuccess(res, { released }, 'Seat hold released');
});

export const ticket = asyncHandler(async (req, res) => {
  const booking = await getBookingForUser(req.params.id, req.user);
  const [bus, ride, user] = await Promise.all([
    buses.findById(booking.bus),
    rides.findById(booking.ride),
    users.findById(booking.user),
  ]);
  const pdf = await generateTicketPdf(booking, user, bus, ride);
  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="${booking.bookingId}.pdf"`,
    'Content-Length': pdf.length,
  });
  return res.end(pdf);
});
