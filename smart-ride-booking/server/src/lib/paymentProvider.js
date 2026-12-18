import crypto from 'node:crypto';
import { config } from '../config/index.js';

const RAZORPAY_API = 'https://api.razorpay.com/v1';

export const activeProvider = () => {
  if (config.payment.provider === 'mock') return 'mock';
  if (config.payment.keyId && config.payment.keySecret) return 'razorpay';
  return 'mock';
};

const authHeader = () =>
  `Basic ${Buffer.from(`${config.payment.keyId}:${config.payment.keySecret}`).toString('base64')}`;

async function razorpayRequest(path, method = 'GET', body = undefined) {
  const response = await fetch(`${RAZORPAY_API}${path}`, {
    method,
    headers: {
      Authorization: authHeader(),
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json?.error?.description || `Razorpay request failed (${response.status})`);
  return json;
}

export async function createProviderOrder({ amount, receipt, notes = {} }) {
  const provider = activeProvider();
  const paise = Math.round(Number(amount) * 100);
  if (provider === 'mock') {
    return {
      provider: 'mock',
      providerOrderId: `order_mock_${crypto.randomBytes(8).toString('hex')}`,
      keyId: 'mock_key',
      amount: paise,
      currency: 'INR',
    };
  }
  const order = await razorpayRequest('/orders', 'POST', {
    amount: paise,
    currency: 'INR',
    receipt: receipt.slice(0, 40),
    notes,
  });
  return {
    provider: 'razorpay',
    providerOrderId: order.id,
    keyId: config.payment.keyId,
    amount: order.amount,
    currency: order.currency,
  };
}

export function verifyProviderSignature({ orderId, paymentId, signature }) {
  if (activeProvider() === 'mock') return true;
  const expected = crypto
    .createHmac('sha256', config.payment.keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const a = Buffer.from(expected);
  const b = Buffer.from(signature || '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function captureProviderPayment(paymentId, amount) {
  if (activeProvider() === 'mock') return { id: paymentId, status: 'captured' };
  return razorpayRequest(`/payments/${paymentId}/capture`, 'POST', {
    amount: Math.round(Number(amount) * 100),
    currency: 'INR',
  });
}

export async function refundProviderPayment(paymentId, amount, reason = 'Customer requested cancellation') {
  if (activeProvider() === 'mock') {
    return { id: `rfnd_mock_${crypto.randomBytes(6).toString('hex')}`, status: 'processed' };
  }
  return razorpayRequest('/refunds', 'POST', {
    payment_id: paymentId,
    amount: Math.round(Number(amount) * 100),
    notes: { reason },
  });
}

export const mockPaymentId = () => `pay_mock_${crypto.randomBytes(8).toString('hex')}`;
