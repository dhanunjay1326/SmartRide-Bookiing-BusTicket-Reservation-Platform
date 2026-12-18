import { Router } from 'express';
import { dashboard, createOperator, listOperators } from '../controllers/admin.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', dashboard);
router.post('/operators', createOperator);
router.get('/operators', listOperators);

export default router;
