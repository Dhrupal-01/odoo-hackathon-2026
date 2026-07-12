import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import {
  createExpense,
  createFuelLog,
  listExpenses,
  listFuelLogs
} from '../services/fuelExpenseService.js';

export const getFuelLogs = asyncHandler(async (req, res) => {
  const logs = await listFuelLogs(req.validated.query);
  return sendSuccess(res, { message: 'Fuel logs retrieved successfully.', data: { logs } });
});

export const postFuelLog = asyncHandler(async (req, res) => {
  const log = await createFuelLog(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Fuel log created successfully.', data: { log } });
});

export const getExpenses = asyncHandler(async (req, res) => {
  const expenses = await listExpenses(req.validated.query);
  return sendSuccess(res, { message: 'Expenses retrieved successfully.', data: { expenses } });
});

export const postExpense = asyncHandler(async (req, res) => {
  const expense = await createExpense(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Expense created successfully.', data: { expense } });
});
