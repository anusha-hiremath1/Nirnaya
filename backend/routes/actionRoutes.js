import express from 'express';
import { getActions, toggleAction } from '../controllers/actionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/', getActions);
router.patch('/:id', toggleAction);

export default router;
