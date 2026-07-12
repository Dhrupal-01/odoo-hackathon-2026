import { Router } from 'express';
import {
  getExpenses,
  getFuelLogs,
  postExpense,
  postFuelLog
} from '../controllers/fuelExpenseController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import {
  createExpenseSchema,
  createFuelLogSchema,
  expenseListSchema,
  fuelLogListSchema
} from '../validators/fuelExpenseValidators.js';

const router = Router();

router.use(authenticate);

// Fuel logs
router.get('/fuel', authorize('FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), validateRequest(fuelLogListSchema), getFuelLogs);
router.post('/fuel', authorize('FLEET_MANAGER', 'DISPATCHER'), validateRequest(createFuelLogSchema), postFuelLog);

// Expenses
router.get('/expenses', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), validateRequest(expenseListSchema), getExpenses);
router.post('/expenses', authorize('FLEET_MANAGER', 'FINANCIAL_ANALYST'), validateRequest(createExpenseSchema), postExpense);

export default router;
