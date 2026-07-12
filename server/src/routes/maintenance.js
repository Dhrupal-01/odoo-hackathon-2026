import { Router } from 'express';
import {
  getMaintenanceLogs,
  postCompleteMaintenance,
  postMaintenanceLog
} from '../controllers/maintenanceController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import {
  createMaintenanceSchema,
  maintenanceIdSchema,
  maintenanceListSchema
} from '../validators/maintenanceValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), validateRequest(maintenanceListSchema), getMaintenanceLogs);
router.post('/', authorize('FLEET_MANAGER'), validateRequest(createMaintenanceSchema), postMaintenanceLog);
router.post('/:id/complete', authorize('FLEET_MANAGER'), validateRequest(maintenanceIdSchema), postCompleteMaintenance);

export default router;
