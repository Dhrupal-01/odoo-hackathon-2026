import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  createDriver,
  deleteDriver,
  getDriverById,
  listDispatchEligibleDrivers,
  listDrivers,
  updateDriver
} from '../services/driverService.js';

export const getDrivers = asyncHandler(async (req, res) => {
  const drivers = await listDrivers(req.validated.query);
  return sendSuccess(res, { message: 'Drivers retrieved successfully.', data: { drivers } });
});

export const getDispatchEligibleDrivers = asyncHandler(async (req, res) => {
  const drivers = await listDispatchEligibleDrivers();
  return sendSuccess(res, { message: 'Dispatch-eligible drivers retrieved successfully.', data: { drivers } });
});

export const getDriver = asyncHandler(async (req, res) => {
  const driver = await getDriverById(req.validated.params.id);
  return sendSuccess(res, { message: 'Driver retrieved successfully.', data: { driver } });
});

export const postDriver = asyncHandler(async (req, res) => {
  const driver = await createDriver(req.validated.body);
  return sendSuccess(res, { status: 201, message: 'Driver created successfully.', data: { driver } });
});

export const patchDriver = asyncHandler(async (req, res) => {
  const driver = await updateDriver(req.validated.params.id, req.validated.body);
  return sendSuccess(res, { message: 'Driver updated successfully.', data: { driver } });
});

export const removeDriver = asyncHandler(async (req, res) => {
  const driver = await deleteDriver(req.validated.params.id);
  return sendSuccess(res, { message: 'Driver archived successfully.', data: { driver } });
});
