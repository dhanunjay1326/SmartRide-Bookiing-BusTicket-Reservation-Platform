import mongoose from 'mongoose';

const busSchema = new mongoose.Schema(
  {
    operator: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true },
    registrationNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    busType: {
      type: String,
      enum: ['AC Sleeper', 'AC Seater', 'Non-AC Sleeper', 'Non-AC Seater', 'Volvo Multi-Axle'],
      default: 'AC Seater',
    },
    capacity: { type: Number, required: true, min: 8, max: 80 },
    amenities: { type: [String], default: [] },
    route: {
      from: { type: String, required: true },
      to: { type: String, required: true },
      fromCity: { type: String, default: '' },
      toCity: { type: String, default: '' },
      distanceKm: { type: Number, default: 0 },
    },
    stops: {
      type: [
        {
          name: { type: String, required: true },
          arrival: { type: String, default: '' },
          distanceKm: { type: Number, default: 0 },
        },
      ],
      default: [],
    },
    rating: {
      average: { type: Number, default: 4.5 },
      count: { type: Number, default: 0 },
    },
    image: { type: String, default: '' },
    basePrice: { type: Number, required: true, min: 1 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

busSchema.index({ 'route.from': 'text', 'route.to': 'text', name: 'text' });

export const Bus = mongoose.models.Bus || mongoose.model('Bus', busSchema);
