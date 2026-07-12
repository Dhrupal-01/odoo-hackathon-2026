import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { createExpense, listExpenses } from '../services/expenseService.js';

export const getExpenses = asyncHandler(async (req, res) => {
  const records = await listExpenses(req.validated.query);
  return sendSuccess(res, { message: 'Expenses retrieved successfully.', data: { records } });
});

export const postExpense = asyncHandler(async (req, res) => {
  const record = await createExpense(req.validated.body, req.user);
  return sendSuccess(res, { status: 201, message: 'Expense created successfully.', data: { record } });
});
