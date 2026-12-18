import { Router } from 'express';
import {
  updateProfile,
  listUsers,
  getUser,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';
import { validate } from '../middleware/validate.js';
import { profileValidator } from '../validators/index.js';

const router = Router();

router.use(protect);
router.put('/profile', uploadSingle('avatar'), profileValidator, validate, updateProfile);
router.get('/', authorize('admin'), listUsers);
router.get('/:id', authorize('admin'), getUser);
router.put('/:id', authorize('admin'), updateUser);
router.delete('/:id', authorize('admin'), deleteUser);

export default router;
