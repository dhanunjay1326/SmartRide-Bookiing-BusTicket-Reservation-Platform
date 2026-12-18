import { Router } from 'express';
import {
  search,
  details,
  popularRoutes,
  homeStats,
  featuredBuses,
  listBuses,
  getBus,
  createBus,
  updateBus,
  deleteBus,
  toggleBus,
} from '../controllers/bus.controller.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { parseJsonFields, validate } from '../middleware/validate.js';
import { busValidator, searchValidator } from '../validators/index.js';

const router = Router();

router.get('/search', searchValidator, validate, optionalAuth, search);
router.get('/popular', popularRoutes);
router.get('/stats', homeStats);
router.get('/featured', featuredBuses);
router.get('/', protect, authorize('admin', 'operator'), listBuses);
router.post('/', protect, authorize('admin', 'operator'), uploadSingle('image'), parseJsonFields(['route', 'amenities', 'stops']), busValidator, validate, createBus);
router.get('/:id', details);
router.put('/:id', protect, authorize('admin', 'operator'), uploadSingle('image'), parseJsonFields(['route', 'amenities', 'stops']), validate, updateBus);
router.patch('/:id/toggle', protect, authorize('admin', 'operator'), toggleBus);
router.delete('/:id', protect, authorize('admin', 'operator'), deleteBus);

export default router;
