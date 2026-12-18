import { Router } from 'express';
import {
  availability,
  upcoming,
  listRides,
  getRide,
  createRide,
  updateRide,
  updateRideStatus,
  deleteRide,
} from '../controllers/ride.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { rideValidator } from '../validators/index.js';

const router = Router();

router.get('/upcoming', upcoming);
router.get('/availability/:id', availability);
router.get('/', protect, authorize('admin', 'operator'), listRides);
router.post('/', protect, authorize('admin', 'operator'), rideValidator, validate, createRide);
router.get('/:id', getRide);
router.put('/:id', protect, authorize('admin', 'operator'), validate, updateRide);
router.patch('/:id/status', protect, authorize('admin', 'operator'), updateRideStatus);
router.delete('/:id', protect, authorize('admin', 'operator'), deleteRide);

export default router;
