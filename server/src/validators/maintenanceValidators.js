import { z } from 'zod';
import { optionalDateInput, optionalText } from './shared.js';

export const maintenanceListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    status: optionalText,
    vehicleId: z.coerce.number().int().positive().optional(),
    search: optionalText,
    startDateFrom: optionalDateInput,
    startDateTo: optionalDateInput
  }),
  params: z.object({}).default({})
});

export const maintenanceIdSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});

export const createMaintenanceSchema = z.object({
  body: z.object({
    vehicleId: z.coerce.number().int().positive(),
    type: z.string().trim().min(1, 'Maintenance type is required.'),
    description: optionalText,
    cost: z.coerce.number().min(0, 'Cost cannot be negative.').optional(),
    startDate: optionalDateInput
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});
