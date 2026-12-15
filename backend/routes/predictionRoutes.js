import express from 'express';
import {
  getSalesPredictions,
  getDemandPredictions,
  getReturnPredictions,
  getProductPerformancePredictions,
  getRecommendations,
} from '../controllers/predictionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);
router.get('/sales', getSalesPredictions);
router.get('/demand', getDemandPredictions);
router.get('/returns', getReturnPredictions);
router.get('/products', getProductPerformancePredictions);
router.get('/recommendations', getRecommendations);

export default router;
