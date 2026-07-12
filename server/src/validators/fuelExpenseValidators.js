import { z } from 'zod';

const optionalText = z.string().trim().optional().transform(val => val === '' ? null : val);
const positiveDecimal = z.coerce.number().positive('Value must be greater than zero.');

export const fuelLogListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    vehicleId: z.coerce.number().int().positive().optional(),
    tripId: z.coerce.number().int().positive().optional()
  }),
  params: z.object({}).default({})
});

export const createFuelLogSchema = z.object({
  body: z.object({
    vehicleId: z.coerce.number().int().positive('Vehicle is required.'),
    tripId: z.coerce.number().int().positive().optional(),
    liters: positiveDecimal,
    cost: positiveDecimal,
    odometerReading: z.coerce.number().min(0).optional(),
    date: z.string().optional()
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});

export const expenseListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    vehicleId: z.coerce.number().int().positive().optional(),
    type: optionalText,
    tripId: z.coerce.number().int().positive().optional()
  }),
  params: z.object({}).default({})
});

export const createExpenseSchema = z.object({
  body: z.object({
    vehicleId: z.coerce.number().int().positive('Vehicle is required.'),
    tripId: z.coerce.number().int().positive().optional(),
    type: z.enum(['TOLL', 'MAINTENANCE', 'PARKING', 'PERMIT', 'OTHER']),
    amount: positiveDecimal,
    description: z.string().trim().optional(),
    date: z.string().optional()
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});
