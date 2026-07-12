import { Router } from 'express';
import {
  getDispatchEligibleDrivers,
  getDriver,
  getDrivers,
  patchDriver,
  postDriver,
  removeDriver
} from '../controllers/driverController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { createDriverSchema, driverIdSchema, driverListSchema, updateDriverSchema } from '../validators/driverValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER'), validateRequest(driverListSchema), getDrivers);
router.get('/dispatch-eligible', authorize('FLEET_MANAGER', 'DISPATCHER'), getDispatchEligibleDrivers);
router.get('/:id', authorize('FLEET_MANAGER', 'DISPATCHER', 'SAFETY_OFFICER'), validateRequest(driverIdSchema), getDriver);
router.post('/', authorize('SAFETY_OFFICER'), validateRequest(createDriverSchema), postDriver);
router.patch('/:id', authorize('SAFETY_OFFICER'), validateRequest(updateDriverSchema), patchDriver);
router.delete('/:id', authorize('SAFETY_OFFICER'), validateRequest(driverIdSchema), removeDriver);

export default router;
