import express from 'express';
import {
  register,
  login,
  demoLogin,
  logout,
  getMe,
  updateProfile,
} from '../controllers/authController.js';
import { protect, requireDB } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', requireDB, register);
router.post('/login', requireDB, login);
router.post('/demo-login', requireDB, demoLogin);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

export default router;
