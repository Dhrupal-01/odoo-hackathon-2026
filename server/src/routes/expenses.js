import { Router } from 'express';
import { getExpenses, postExpense } from '../controllers/expenseController.js';
import authenticate from '../middleware/authenticate.js';
import authorize from '../middleware/authorize.js';
import validateRequest from '../middleware/validate.js';
import { createExpenseSchema, expenseListSchema } from '../validators/expenseValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', authorize('FLEET_MANAGER', 'DISPATCHER', 'FINANCIAL_ANALYST'), validateRequest(expenseListSchema), getExpenses);
router.post('/', authorize('FINANCIAL_ANALYST'), validateRequest(createExpenseSchema), postExpense);

export default router;
