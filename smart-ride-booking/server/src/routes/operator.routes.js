import { Router } from 'express';
import { dashboard } from '../controllers/operator.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('operator'));
router.get('/dashboard', dashboard);

export default router;
