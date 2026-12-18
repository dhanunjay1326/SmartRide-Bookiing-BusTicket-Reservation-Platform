import { Router } from 'express';
import authRoutes from './auth.routes.js';
import busRoutes from './bus.routes.js';
import rideRoutes from './ride.routes.js';
import bookingRoutes from './booking.routes.js';
import paymentRoutes from './payment.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';
import operatorRoutes from './operator.routes.js';

const router = Router();

router.get('/health', (_req, res) => res.json({
  success: true,
  message: 'Smart Ride API is running',
  timestamp: new Date().toISOString(),
}));

router.use('/auth', authRoutes);
router.use('/buses', busRoutes);
router.use('/rides', rideRoutes);
router.use('/bookings', bookingRoutes);
router.use('/payments', paymentRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/operator', operatorRoutes);

export default router;
