import { Router } from 'express';
import {
  getMaintenanceRecord,
  getMaintenanceRecords,
  postCancelMaintenance,
  postCompleteMaintenance,
  postMaintenance
} from '../controllers/maintenanceController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { createMaintenanceSchema, maintenanceIdSchema, maintenanceListSchema } from '../validators/maintenanceValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'), validateRequest(maintenanceListSchema), getMaintenanceRecords);
router.get('/:id', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'), validateRequest(maintenanceIdSchema), getMaintenanceRecord);
router.post('/', authorize('FLEET_MANAGER'), validateRequest(createMaintenanceSchema), postMaintenance);
router.post('/:id/complete', authorize('FLEET_MANAGER'), validateRequest(maintenanceIdSchema), postCompleteMaintenance);
router.post('/:id/cancel', authorize('FLEET_MANAGER'), validateRequest(maintenanceIdSchema), postCancelMaintenance);

export default router;
