import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  cancelTrip,
  completeTrip,
  createTrip,
  dispatchTrip,
  evaluateTripReadiness,
  getTripById,
  listTrips
} from '../services/tripService.js';

export const getTrips = asyncHandler(async (req, res) => {
  const trips = await listTrips(req.validated.query);
  return sendSuccess(res, { message: 'Trips retrieved successfully.', data: { trips } });
});

export const getTrip = asyncHandler(async (req, res) => {
  const trip = await getTripById(req.validated.params.id);
  return sendSuccess(res, { message: 'Trip retrieved successfully.', data: { trip } });
});

export const postTrip = asyncHandler(async (req, res) => {
  const trip = await createTrip(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Trip created successfully.', data: { trip } });
});

export const postReadiness = asyncHandler(async (req, res) => {
  const readiness = await evaluateTripReadiness(req.validated.params.id);
  return sendSuccess(res, { message: 'Dispatch readiness evaluated', data: readiness });
});

export const postDispatch = asyncHandler(async (req, res) => {
  const trip = await dispatchTrip(req.validated.params.id, req.user);
  return sendSuccess(res, { message: 'Trip dispatched successfully.', data: { trip } });
});

export const postComplete = asyncHandler(async (req, res) => {
  const trip = await completeTrip(req.validated.params.id, req.validated.body, req.user);
  return sendSuccess(res, { message: 'Trip completed successfully.', data: { trip } });
});

export const postCancel = asyncHandler(async (req, res) => {
  const trip = await cancelTrip(req.validated.params.id, req.user);
  return sendSuccess(res, { message: 'Trip cancelled successfully.', data: { trip } });
});
