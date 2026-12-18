import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema(
  {
    number: { type: String, required: true },
    type: { type: String, enum: ['lower', 'upper'], default: 'lower' },
    price: { type: Number, required: true },
    row: { type: Number, default: 1 },
    column: { type: String, default: 'A' },
  },
  { _id: false },
);

const rideSchema = new mongoose.Schema(
  {
    bus: { type: mongoose.Schema.Types.ObjectId, ref: 'Bus', required: true, index: true },
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    departure: { type: Date, required: true, index: true },
    arrival: { type: Date, required: true },
    durationMinutes: { type: Number, required: true },
    from: { type: String, required: true },
    to: { type: String, required: true },
    boardingPoint: { type: String, default: '' },
    droppingPoint: { type: String, default: '' },
    stops: { type: [String], default: [] },
    price: { type: Number, required: true },
    seats: { type: [seatSchema], default: [] },
    totalSeats: { type: Number, required: true },
    status: { type: String, enum: ['scheduled', 'cancelled', 'completed'], default: 'scheduled' },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

rideSchema.index({ from: 1, to: 1, departure: 1 });

export const Ride = mongoose.models.Ride || mongoose.model('Ride', rideSchema);
