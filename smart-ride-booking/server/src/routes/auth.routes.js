import { Router } from 'express';
import {
  registerUser,
  loginUser,
  logoutUser,
  refreshUser,
  getMe,
  forgotPassword,
  resetUserPassword,
  updatePassword,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  registerValidator,
  loginValidator,
  forgotValidator,
  resetValidator,
  passwordValidator,
} from '../validators/index.js';

const router = Router();

router.post('/register', registerValidator, validate, registerUser);
router.post('/login', loginValidator, validate, loginUser);
router.post('/logout', protect, logoutUser);
router.post('/refresh', refreshUser);
router.get('/me', protect, getMe);
router.post('/forgot-password', forgotValidator, validate, forgotPassword);
router.post('/reset-password', resetValidator, validate, resetUserPassword);
router.post('/change-password', protect, passwordValidator, validate, updatePassword);

export default router;
