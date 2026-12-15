import express from 'express';
import { uploadCsvData, reloadDemoData } from '../controllers/uploadController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.post('/csv', uploadCsvData);
router.post('/seed-demo', reloadDemoData);

export default router;
