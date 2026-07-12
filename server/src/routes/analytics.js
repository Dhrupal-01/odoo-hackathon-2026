import { Router } from 'express';
import { exportCSV, getAnalytics } from '../controllers/analyticsController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), getAnalytics);
router.get('/export/csv', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), exportCSV);

export default router;
