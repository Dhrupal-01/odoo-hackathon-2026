import { Router } from 'express';
import {
  getTrip,
  getTrips,
  postCancel,
  postComplete,
  postDispatch,
  postReadiness,
  postTrip
} from '../controllers/tripController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { completeTripSchema, createTripSchema, tripIdSchema, tripListSchema } from '../validators/tripValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER'), validateRequest(tripListSchema), getTrips);
router.get('/:id', authorize('FLEET_MANAGER', 'DISPATCHER'), validateRequest(tripIdSchema), getTrip);
router.post('/', authorize('DISPATCHER'), validateRequest(createTripSchema), postTrip);
router.post('/:id/readiness', authorize('DISPATCHER'), validateRequest(tripIdSchema), postReadiness);
router.post('/:id/dispatch', authorize('DISPATCHER'), validateRequest(tripIdSchema), postDispatch);
router.post('/:id/complete', authorize('DISPATCHER'), validateRequest(completeTripSchema), postComplete);
router.post('/:id/cancel', authorize('DISPATCHER'), validateRequest(tripIdSchema), postCancel);

export default router;
