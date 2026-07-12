import { Router } from 'express';
import { getFleetReportController, getVehicleReportController } from '../controllers/reportController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { fleetReportSchema, vehicleReportSchema } from '../validators/reportValidators.js';

const router = Router();

router.use(authenticate);
router.get('/fleet', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), validateRequest(fleetReportSchema), getFleetReportController);
router.get('/vehicles/:id', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), validateRequest(vehicleReportSchema), getVehicleReportController);

export default router;
