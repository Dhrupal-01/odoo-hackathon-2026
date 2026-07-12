import { z } from 'zod';
import { dateInput, optionalDateInput } from './shared.js';

export const fuelLogListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    vehicleId: z.coerce.number().int().positive().optional(),
    tripId: z.coerce.number().int().positive().optional(),
    dateFrom: optionalDateInput,
    dateTo: optionalDateInput
  }),
  params: z.object({}).default({})
});

export const createFuelLogSchema = z.object({
  body: z.object({
    vehicleId: z.coerce.number().int().positive(),
    tripId: z.coerce.number().int().positive().optional(),
    liters: z.coerce.number().positive('Liters must be greater than zero.'),
    cost: z.coerce.number().min(0, 'Cost cannot be negative.'),
    odometerReading: z.coerce.number().min(0, 'Odometer reading cannot be negative.').optional(),
    date: dateInput
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});
