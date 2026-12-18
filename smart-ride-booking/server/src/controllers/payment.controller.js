import { asyncHandler } from '../lib/asyncHandler.js';
import { sendSuccess } from '../lib/response.js';
import { ApiError } from '../lib/ApiError.js';
import { config } from '../config/index.js';
import {
  createOrder,
  verifyPayment,
  failPayment,
  listPayments,
  refundPayment,
  paymentProviderName,
} from '../services/payment.service.js';
import { bookings, payments } from '../models/index.js';

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const result = await createOrder(req.user._id, req.body.bookingId);
  return sendSuccess(res, result, 'Payment order created', 201);
});

export const verify = asyncHandler(async (req, res) => {
  const result = await verifyPayment(req.user._id, req.body);
  return sendSuccess(res, result, result.alreadyPaid ? 'Payment already captured' : 'Payment verified and booking confirmed');
});

export const mockPay = asyncHandler(async (req, res) => {
  if (paymentProviderName() === 'razorpay') {
    throw ApiError.badRequest('Mock payments are disabled in live mode');
  }
  const result = await verifyPayment(req.user._id, { ...req.body, signature: 'mock-signature' });
  return sendSuccess(res, result, 'Mock payment successful');
});

export const fail = asyncHandler(async (req, res) => {
  const result = await failPayment(req.user._id, req.body.orderId, req.body.reason);
  return sendSuccess(res, result, 'Payment marked as failed');
});

export const gatewayConfig = asyncHandler(async (_req, res) => {
  return sendSuccess(res, {
    provider: paymentProviderName(),
    keyId: paymentProviderName() === 'razorpay' ? config.payment.keyId : 'mock_key',
  }, 'Payment gateway configuration');
});

export const list = asyncHandler(async (req, res) => {
  const result = await listPayments(req.query, req.user);
  return sendSuccess(res, result.results, 'Transactions', 200, result.meta);
});

export const refund = asyncHandler(async (req, res) => {
  const result = await refundPayment(req.params.id, req.body?.reason || 'Administrator refund');
  return sendSuccess(res, result, 'Refund processed');
});

export const getOne = asyncHandler(async (req, res) => {
  const payment = await payments.findById(req.params.id);
  if (!payment) throw ApiError.notFound('Payment not found');
  if (req.user.role === 'admin') return sendSuccess(res, payment, 'Payment');
  if (req.user.role === 'operator') {
    const booking = await bookings.findById(payment.booking);
    if (booking && String(booking.operator) === String(req.user._id)) {
      return sendSuccess(res, payment, 'Payment');
    }
    throw ApiError.forbidden('Not your payment');
  }
  if (String(payment.user) !== String(req.user._id)) throw ApiError.forbidden('Not your payment');
  return sendSuccess(res, payment, 'Payment');
});
