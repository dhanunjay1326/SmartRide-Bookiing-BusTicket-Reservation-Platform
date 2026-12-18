import { Router } from 'express';
import {
  create,
  mine,
  all,
  getOne,
  cancel,
  quote,
  availability,
  acquireSeatLocks,
  releaseSeatLocks,
  ticket,
} from '../controllers/booking.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { bookingValidator } from '../validators/index.js';

const router = Router();

router.use(protect);

router.post('/quote', quote);
router.post('/locks', acquireSeatLocks);
router.delete('/locks', releaseSeatLocks);
router.get('/mine', mine);
router.get('/all', authorize('admin', 'operator'), all);
router.get('/availability/:id', availability);
router.post('/', bookingValidator, validate, create);
router.get('/:id', getOne);
router.post('/:id/cancel', cancel);
router.get('/:id/ticket', ticket);

export default router;
