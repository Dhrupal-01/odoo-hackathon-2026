import { z } from 'zod';
import { dateInput, optionalDateInput } from './shared.js';
const expenseTypes = ['TOLL', 'MAINTENANCE', 'PARKING', 'PERMIT', 'OTHER'];

export const expenseListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    vehicleId: z.coerce.number().int().positive().optional(),
    tripId: z.coerce.number().int().positive().optional(),
    type: z.enum(expenseTypes).optional(),
    dateFrom: optionalDateInput,
    dateTo: optionalDateInput
  }),
  params: z.object({}).default({})
});

export const createExpenseSchema = z.object({
  body: z.object({
    vehicleId: z.coerce.number().int().positive(),
    tripId: z.coerce.number().int().positive().optional(),
    type: z.enum(expenseTypes),
    amount: z.coerce.number().min(0, 'Amount cannot be negative.'),
    description: z.string().trim().min(1).optional(),
    date: dateInput
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});
