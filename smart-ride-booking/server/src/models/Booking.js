import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true, index: true },
    ticketNo: { type: String, default: '' },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    ride: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride', required: true },
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true },
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seats: {
      type: [
        {
          number: { type: String, required: true },
          type: { type: String, default: 'lower' },
          price: { type: Number, required: true },
        },
      ],
      default: [],
    },
    passengers: {
      type: [
        {
          name: { type: String, required: true },
          age: { type: Number, default: 0 },
          gender: { type: String, default: '' },
        },
      ],
      default: [],
    },
    from: { type: String, required: true },
    to: { type: String, required: true },
    boardingPoint: { type: String, default: '' },
    droppingPoint: { type: String, default: '' },
    travelDate: { type: Date, required: true },
    couponCode: { type: String, default: '' },
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'failed'],
      default: 'pending',
      index: true,
    },
    paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending' },
    payment: { type: mongoose.Schema.Types.ObjectId, ref: 'Payment', default: null },
    refundAmount: { type: Number, default: 0 },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String, default: '' },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

bookingSchema.index({ user: 1, createdAt: -1 });

export const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
