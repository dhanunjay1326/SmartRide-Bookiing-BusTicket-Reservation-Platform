import { Router } from 'express';
import {
  createPaymentOrder,
  verify,
  mockPay,
  fail,
  gatewayConfig,
  list,
  refund,
  getOne,
} from '../controllers/payment.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { paymentVerifyValidator, refundValidator } from '../validators/index.js';

const router = Router();

router.get('/config', gatewayConfig);

router.use(protect);
router.post('/create-order', createPaymentOrder);
router.post('/verify', paymentVerifyValidator, validate, verify);
router.post('/mock-pay', paymentVerifyValidator, validate, mockPay);
router.post('/fail', fail);
router.get('/', authorize('admin', 'operator'), list);
router.get('/:id', getOne);
router.post('/:id/refund', authorize('admin'), refundValidator, validate, refund);

export default router;
