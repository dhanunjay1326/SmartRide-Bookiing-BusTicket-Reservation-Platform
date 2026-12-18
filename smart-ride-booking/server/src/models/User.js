import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false, minlength: 6 },
    phone: { type: String, default: '', trim: true },
    role: { type: String, enum: ['customer', 'operator', 'admin'], default: 'customer', index: true },
    avatar: { type: String, default: '' },
    isVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      pincode: { type: String, default: '' },
    },
    operatorInfo: {
      companyName: { type: String, default: '' },
      licenseNumber: { type: String, default: '' },
    },
    refreshTokenHash: { type: String, default: '' },
    passwordResetToken: { type: String, default: '' },
    passwordResetExpires: { type: Date, default: null },
  },
  { timestamps: true, toJSON: { virtuals: true } },
);

userSchema.index({ role: 1, isActive: 1 });

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.models.User || mongoose.model('User', userSchema);
