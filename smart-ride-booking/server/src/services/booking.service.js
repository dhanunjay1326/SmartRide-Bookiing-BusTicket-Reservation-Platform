import crypto from 'node:crypto';
import { ApiError } from '../lib/ApiError.js';
import { bookings, rides, buses, payments, users } from '../models/index.js';
import { getRideAvailability } from './seat.service.js';
import { isLockedByOther, releaseLocks } from '../lib/seatLock.js';
import { broadcastSeatUpdate } from '../socket/index.js';
import { paginationMeta } from '../lib/response.js';
import { mailTemplates, sendMail } from '../lib/email.js';
import { refundProviderPayment } from '../lib/paymentProvider.js';

const populateBooking = [
  { path: 'ride' },
  { path: 'bus' },
  { path: 'operator', select: 'name' },
  { path: 'user', select: 'name email phone' },
  { path: 'payment' },
];

const COUPONS = {
  SAVE10: { percent: 10, label: 'SAVE10' },
  FIRST20: { percent: 20, max: 200, label: 'FIRST20' },
  WEEKEND15: { percent: 15, label: 'WEEKEND15' },
};

export function calculateFare(seats, couponCode = '') {
  const subtotal = seats.reduce((sum, seat) => sum + Number(seat.price), 0);
  const coupon = COUPONS[String(couponCode).toUpperCase()];
  let discount = 0;
  if (coupon) {
    discount = (subtotal * coupon.percent) / 100;
    if (coupon.max) discount = Math.min(discount, coupon.max);
  }
  discount = Math.round(discount);
  const tax = Math.round((subtotal - discount) * 0.05);
  return {
    subtotal,
    discount,
    tax,
    totalAmount: subtotal - discount + tax,
    couponCode: coupon ? coupon.label : '',
  };
}

const makeId = (prefix) =>
  `${prefix}${Date.now().toString(36).toUpperCase()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

export async function createBooking(userId, payload) {
  const ride = await rides.findById(payload.rideId);
  if (!ride) throw ApiError.notFound('Ride not found');
  if (ride.status !== 'scheduled') throw ApiError.badRequest('This ride is not available for booking');
  if (new Date(ride.departure).getTime() < Date.now() - 60_000) {
    throw ApiError.badRequest('This ride has already departed');
  }

  const requested = payload.seats.map((seat) => String(seat.number).trim().toUpperCase());
  const unique = new Set(requested);
  if (unique.size !== requested.length) throw ApiError.badRequest('Duplicate seats selected');

  const validSeats = ride.seats || [];
  const selected = await Promise.all(requested.map(async (number) => {
    const seat = validSeats.find((item) => String(item.number).toUpperCase() === number);
    if (!seat) throw ApiError.badRequest(`Seat ${number} does not exist on this ride`);
    if (isLockedByOther(ride._id, seat.number, userId)) {
      throw ApiError.conflict(`Seat ${seat.number} was just reserved by another passenger`);
    }
    const existing = await bookings.findOne({
      ride: String(ride._id),
      status: { $in: ['pending', 'confirmed'] },
      'seats.number': seat.number,
    });
    if (existing) throw ApiError.conflict(`Seat ${seat.number} is already booked`);
    return {
      number: seat.number,
      type: seat.type || 'lower',
      price: Number(seat.price),
      row: seat.row,
      column: seat.column,
    };
  }));

  const user = await users.findById(userId);
  if (!user) throw ApiError.unauthorized('Account not found');

  const passengers = payload.passengers.map((passenger, index) => ({
    name: passenger.name?.trim() || user.name,
    age: Number(passenger.age) || 0,
    gender: passenger.gender || '',
    seat: selected[index]?.number || selected[0]?.number || '',
  }));

  const fare = calculateFare(selected, payload.couponCode);
  const booking = await bookings.create({
    bookingId: makeId('SR'),
    ticketNo: makeId('TKT'),
    user: String(userId),
    ride: String(ride._id),
    bus: String(ride.bus),
    operator: String(ride.operator),
    seats: selected.map(({ number, type, price }) => ({ number, type, price })),
    passengers,
    from: ride.from,
    to: ride.to,
    boardingPoint: payload.boardingPoint || ride.boardingPoint || ride.from,
    droppingPoint: payload.droppingPoint || ride.droppingPoint || ride.to,
    travelDate: ride.departure,
    ...fare,
    status: 'pending',
    paymentStatus: 'pending',
  });

  releaseLocks(ride._id, requested, userId);
  await broadcastSeatUpdate(ride._id);
  return booking;
}

export async function findBooking(filter, options = {}) {
  return bookings.findOne(filter, { ...options, populate: populateBooking });
}

export async function getMyBookings(userId, query = {}) {
  const filter = { user: String(userId) };
  if (query.status && query.status !== 'all') filter.status = query.status;
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const list = await bookings.find(filter, {
    sort: { createdAt: -1 },
    skip: (page - 1) * limit,
    limit,
    populate: populateBooking,
  });
  const total = await bookings.countDocuments(filter);
  return { results: list, meta: paginationMeta(total, page, limit) };
}

export async function getAllBookings(query = {}) {
  const filter = {};
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.operatorId) filter.operator = query.operatorId;
  if (query.search) filter.bookingId = { $regex: query.search, $options: 'i' };
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 100);
  const list = await bookings.find(filter, {
    sort: { createdAt: -1 },
    skip: (page - 1) * limit,
    limit,
    populate: populateBooking,
  });
  const total = await bookings.countDocuments(filter);
  return { results: list, meta: paginationMeta(total, page, limit) };
}

export async function getBookingForUser(id, user) {
  const booking = await findBooking({ _id: id });
  if (!booking) throw ApiError.notFound('Booking not found');
  if (user.role === 'admin') return booking;
  if (user.role === 'operator') {
    const owner = booking.operator?._id || booking.operator;
    if (String(owner) === String(user._id)) return booking;
    throw ApiError.forbidden('This booking belongs to another operator');
  }
  if (String(booking.user?._id || booking.user) !== String(user._id)) {
    throw ApiError.forbidden('This booking belongs to another account');
  }
  return booking;
}

export function refundPolicy(booking) {
  const hours = (new Date(booking.travelDate).getTime() - Date.now()) / 3_600_000;
  if (hours < 1) return 0;
  if (hours < 4) return 50;
  if (hours < 12) return 70;
  if (hours < 24) return 85;
  return 90;
}

export async function cancelBooking(id, user, reason = '') {
  const booking = await getBookingForUser(id, user);
  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw ApiError.badRequest(`Booking is already ${booking.status}`);
  }
  if (new Date(booking.travelDate).getTime() < Date.now()) {
    throw ApiError.badRequest('Cancellation is no longer allowed after departure');
  }

  const percent = refundPolicy(booking);
  const refundAmount = booking.paymentStatus === 'paid' ? Math.round((booking.totalAmount * percent) / 100) : 0;

  await bookings.updateById(booking._id, {
    status: 'cancelled',
    paymentStatus: refundAmount > 0 ? 'refunded' : booking.paymentStatus,
    refundAmount,
    cancelledAt: new Date(),
    cancellationReason: reason,
  });

  const payment = await payments.findOne({ booking: String(booking._id) });
  if (payment) {
    let refundRef = '';
    if (refundAmount > 0 && payment.providerPaymentId) {
      try {
        const result = await refundProviderPayment(payment.providerPaymentId, refundAmount, reason || 'Customer cancellation');
        refundRef = result.id || '';
      } catch (error) {
        console.error('[refund] provider error:', error.message);
      }
    }
    await payments.updateById(payment._id, {
      status: refundAmount > 0 ? 'refunded' : payment.status,
      refund: {
        amount: refundAmount,
        reason: reason || 'Customer cancellation',
        reference: refundRef,
        createdAt: refundAmount > 0 ? new Date() : null,
      },
      $push: {
        transactions: {
          type: 'refund',
          amount: refundAmount,
          status: refundAmount > 0 ? 'processed' : 'not_applicable',
          reference: refundRef,
          note: `${percent}% cancellation policy`,
          createdAt: new Date(),
        },
      },
    });
  }

  await broadcastSeatUpdate(booking.ride);
  const account = await users.findById(booking.user);
  if (account) {
    const template = mailTemplates.bookingCancelled(account.name, { ...booking, refundAmount });
    sendMail(account.email, template.subject, template.html).catch(() => {});
  }

  return { bookingId: booking.bookingId, refundAmount, refundPercent: percent };
}

export async function confirmBooking(bookingId, paymentId) {
  await bookings.updateById(bookingId, { status: 'confirmed', paymentStatus: 'paid', payment: String(paymentId) });
  const booking = await findBooking({ _id: bookingId });
  const user = await users.findById(booking.user);
  if (user) {
    const template = mailTemplates.bookingConfirmed(user.name, booking);
    sendMail(user.email, template.subject, template.html).catch(() => {});
  }
  await broadcastSeatUpdate(booking.ride);
  return booking;
}

export async function getAvailabilityForRide(rideId) {
  const availability = await getRideAvailability(rideId);
  if (!availability) throw ApiError.notFound('Ride not found');
  return availability;
}
