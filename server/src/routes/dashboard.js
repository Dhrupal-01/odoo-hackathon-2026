import { Router } from 'express';
import { getActivity, getAlerts, getSummary } from '../controllers/dashboardController.js';
import authenticate from '../middleware/authenticate.js';
import validateRequest from '../middleware/validate.js';
import { dashboardFilterSchema } from '../validators/dashboardValidators.js';

const router = Router();

router.use(authenticate);
router.get('/summary', validateRequest(dashboardFilterSchema), getSummary);
router.get('/alerts', validateRequest(dashboardFilterSchema), getAlerts);
router.get('/recent-activity', validateRequest(dashboardFilterSchema), getActivity);

export default router;
