import { Router } from 'express';
import {
  getDispatchEligibleVehicles,
  getVehicle,
  getVehicleCosts,
  getVehicles,
  patchVehicle,
  postVehicle,
  removeVehicle
} from '../controllers/vehicleController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { createVehicleSchema, updateVehicleSchema, vehicleIdSchema, vehicleListSchema } from '../validators/vehicleValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'), validateRequest(vehicleListSchema), getVehicles);
router.get('/dispatch-eligible', authorize('FLEET_MANAGER', 'DISPATCHER'), getDispatchEligibleVehicles);
router.get('/:id/cost-summary', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), validateRequest(vehicleIdSchema), getVehicleCosts);
router.get('/:id', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER', 'FINANCIAL_ANALYST'), validateRequest(vehicleIdSchema), getVehicle);
router.post('/', authorize('FLEET_MANAGER'), validateRequest(createVehicleSchema), postVehicle);
router.patch('/:id', authorize('FLEET_MANAGER'), validateRequest(updateVehicleSchema), patchVehicle);
router.delete('/:id', authorize('FLEET_MANAGER'), validateRequest(vehicleIdSchema), removeVehicle);

export default router;
