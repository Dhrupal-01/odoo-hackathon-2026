import { z } from 'zod';

const optionalText = z.string().trim().optional().transform(val => val === '' ? null : val);

export const maintenanceListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    status: optionalText,
    vehicleId: z.coerce.number().int().positive().optional(),
    search: optionalText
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
    vehicleId: z.coerce.number().int().positive('Vehicle is required.'),
    type: z.string().trim().min(1, 'Service type is required.'),
    description: z.string().trim().optional(),
    cost: z.coerce.number().min(0, 'Cost cannot be negative.').optional(),
    startDate: z.string().optional()
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});
