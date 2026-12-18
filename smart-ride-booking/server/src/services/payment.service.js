import crypto from 'node:crypto';
import { ApiError } from '../lib/ApiError.js';
import { bookings, payments } from '../models/index.js';
import {
  activeProvider,
  createProviderOrder,
  verifyProviderSignature,
  captureProviderPayment,
  refundProviderPayment,
  mockPaymentId,
} from '../lib/paymentProvider.js';
import { confirmBooking } from './booking.service.js';
import { broadcastSeatUpdate } from '../socket/index.js';
import { paginationMeta } from '../lib/response.js';

const ensureOwner = (booking, user) => {
  if (String(booking.user) !== String(user._id) && user.role !== 'admin') {
    throw ApiError.forbidden('This booking belongs to another account');
  }
};

export async function createOrder(userId, bookingId) {
  const booking = await bookings.findById(bookingId);
  if (!booking) throw ApiError.notFound('Booking not found');
  ensureOwner(booking, { _id: userId, role: 'customer' });
  if (booking.status !== 'pending') throw ApiError.badRequest('This booking has already been processed');

  const existing = await payments.findOne({ booking: String(booking._id), status: 'created' });
  if (existing) {
    return {
      payment: existing,
      order: {
        id: existing.providerOrderId || existing.orderId,
        key: existing.provider === 'razorpay' ? existing.keyId || existing.gatewayKey : 'mock_key',
        amount: existing.amount,
        currency: existing.currency,
        provider: existing.provider,
      },
    };
  }

  const providerResult = await createProviderOrder({
    amount: booking.totalAmount,
    receipt: booking.bookingId,
    notes: { bookingId: booking.bookingId },
  });

  const payment = await payments.create({
    booking: String(booking._id),
    user: String(userId),
    orderId: `ord_${crypto.randomBytes(8).toString('hex')}`,
    provider: providerResult.provider,
    providerOrderId: providerResult.providerOrderId,
    keyId: providerResult.keyId,
    amount: booking.totalAmount,
    currency: providerResult.currency || 'INR',
    status: 'created',
    transactions: [
      {
        type: 'order',
        amount: booking.totalAmount,
        status: 'created',
        reference: providerResult.providerOrderId,
        note: 'Payment order created',
        createdAt: new Date(),
      },
    ],
  });

  await bookings.updateById(booking._id, { payment: String(payment._id) });
  return {
    payment,
    order: {
      id: providerResult.providerOrderId,
      key: providerResult.keyId,
      amount: providerResult.amount / 100,
      currency: providerResult.currency || 'INR',
      provider: providerResult.provider,
    },
  };
}

export async function verifyPayment(userId, { orderId, paymentId, signature = 'mock' }) {
  const payment = await payments.findOne({
    $or: [{ providerOrderId: orderId }, { orderId }],
  });
  if (!payment) throw ApiError.notFound('Payment order not found');
  if (String(payment.user) !== String(userId) && userId !== 'admin') {
    throw ApiError.forbidden('This payment belongs to another account');
  }
  if (payment.status === 'captured') {
    const booking = await bookings.findById(payment.booking);
    return { booking, payment, alreadyPaid: true };
  }
  if (payment.status !== 'created' && payment.status !== 'authorized') {
    throw ApiError.badRequest(`Payment is already ${payment.status}`);
  }

  const valid = verifyProviderSignature({
    orderId: payment.providerOrderId || payment.orderId,
    paymentId,
    signature,
  });
  if (!valid) {
    await payments.updateById(payment._id, {
      status: 'failed',
      failureReason: 'Signature verification failed',
      $push: {
        transactions: {
          type: 'failure',
          amount: payment.amount,
          status: 'signature_invalid',
          reference: paymentId,
          note: 'Payment signature could not be verified',
          createdAt: new Date(),
        },
      },
    });
    throw ApiError.badRequest('Payment verification failed');
  }

  try {
    await captureProviderPayment(paymentId, payment.amount);
  } catch (error) {
    console.error('[payment] capture error:', error.message);
  }

  await payments.updateById(payment._id, {
    status: 'captured',
    providerPaymentId: paymentId,
    signature,
    method: payment.provider === 'mock' ? 'Mock Card' : 'Razorpay',
    $push: {
      transactions: {
        type: 'capture',
        amount: payment.amount,
        status: 'captured',
        reference: paymentId,
        note: 'Payment captured successfully',
        createdAt: new Date(),
      },
    },
  });

  const booking = await confirmBooking(payment.booking, payment._id);
  await broadcastSeatUpdate(booking.ride);
  return { booking, payment: await payments.findById(payment._id), alreadyPaid: false };
}

export async function failPayment(userId, orderId, reason = 'Payment cancelled by user') {
  const payment = await payments.findOne({ $or: [{ providerOrderId: orderId }, { orderId }] });
  if (!payment) throw ApiError.notFound('Payment order not found');
  if (String(payment.user) !== String(userId)) throw ApiError.forbidden('Not your payment');
  if (payment.status === 'captured') throw ApiError.badRequest('Payment is already captured');

  await payments.updateById(payment._id, {
    status: 'failed',
    failureReason: reason,
    $push: {
      transactions: {
        type: 'failure',
        amount: payment.amount,
        status: 'failed',
        note: reason,
        createdAt: new Date(),
      },
    },
  });
  await bookings.updateById(payment.booking, { status: 'failed', paymentStatus: 'failed' });
  await broadcastSeatUpdate((await bookings.findById(payment.booking))?.ride);
  return { failed: true };
}

export async function listPayments(query = {}, user = null) {
  const filter = {};
  if (query.status && query.status !== 'all') filter.status = query.status;
  if (query.userId) filter.user = query.userId;
  if (user?.role === 'operator') {
    const operatorBookings = await bookings.find({ operator: String(user._id) }, { select: '_id' });
    filter.booking = { $in: operatorBookings.map((booking) => String(booking._id)) };
    if (!operatorBookings.length) {
      const page = Math.max(Number(query.page) || 1, 1);
      const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 100);
      return { results: [], meta: paginationMeta(0, page, limit) };
    }
  }
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 15, 1), 100);
  const results = await payments.find(filter, { sort: { createdAt: -1 }, skip: (page - 1) * limit, limit });
  const total = await payments.countDocuments(filter);
  return { results, meta: paginationMeta(total, page, limit) };
}

export async function refundPayment(id, reason = 'Admin refund') {
  const payment = await payments.findById(id);
  if (!payment) throw ApiError.notFound('Payment not found');
  if (payment.status === 'refunded') throw ApiError.badRequest('Payment already refunded');
  if (payment.status !== 'captured') throw ApiError.badRequest('Only captured payments can be refunded');

  let reference = '';
  try {
    const result = await refundProviderPayment(payment.providerPaymentId, payment.amount, reason);
    reference = result.id || '';
  } catch (error) {
    console.error('[refund] provider error:', error.message);
  }
  await payments.updateById(id, {
    status: 'refunded',
    refund: { amount: payment.amount, reason, reference, createdAt: new Date() },
    $push: {
      transactions: {
        type: 'refund',
        amount: payment.amount,
        status: 'processed',
        reference,
        note: reason,
        createdAt: new Date(),
      },
    },
  });
  await bookings.updateById(payment.booking, { status: 'cancelled', paymentStatus: 'refunded', refundAmount: payment.amount, cancelledAt: new Date() });
  await broadcastSeatUpdate((await bookings.findById(payment.booking))?.ride);
  return { refunded: true, amount: payment.amount, reference };
}

export const paymentProviderName = activeProvider;
