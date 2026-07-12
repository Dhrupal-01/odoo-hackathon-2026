import { Router } from 'express';
import { getFuelLogs, postFuelLog } from '../controllers/fuelLogController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { createFuelLogSchema, fuelLogListSchema } from '../validators/fuelLogValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), validateRequest(fuelLogListSchema), getFuelLogs);
router.post('/', authorize('FINANCIAL_ANALYST'), validateRequest(createFuelLogSchema), postFuelLog);

export default router;
