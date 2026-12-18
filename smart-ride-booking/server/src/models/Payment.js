import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: String, required: true, unique: true, index: true },
    provider: { type: String, enum: ['razorpay', 'mock'], default: 'mock' },
    providerOrderId: { type: String, default: '' },
    keyId: { type: String, default: '' },
    providerPaymentId: { type: String, default: '' },
    signature: { type: String, default: '' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    status: {
      type: String,
      enum: ['created', 'authorized', 'captured', 'failed', 'refunded'],
      default: 'created',
      index: true,
    },
    method: { type: String, default: '' },
    failureReason: { type: String, default: '' },
    refund: {
      amount: { type: Number, default: 0 },
      reason: { type: String, default: '' },
      reference: { type: String, default: '' },
      createdAt: { type: Date, default: null },
    },
    transactions: {
      type: [
        {
          type: { type: String, enum: ['order', 'capture', 'failure', 'refund'], default: 'order' },
          amount: { type: Number, default: 0 },
          status: { type: String, default: '' },
          reference: { type: String, default: '' },
          note: { type: String, default: '' },
          createdAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
