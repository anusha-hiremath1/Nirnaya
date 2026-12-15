import express from 'express';
import { askCopilot } from '../controllers/copilotController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/ask', protect, askCopilot);

export default router;
