import { z } from 'zod';

const positiveDecimal = z.coerce.number().positive('Value must be greater than zero.');
const optionalText = z.string().trim().optional().transform(val => val === '' ? null : val);

export const vehicleListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    status: optionalText,
    type: optionalText,
    region: optionalText,
    search: optionalText
  }),
  params: z.object({}).default({})
});

export const vehicleIdSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});

export const createVehicleSchema = z.object({
  body: z.object({
    registrationNumber: z.string().trim().min(1, 'Registration number is required.'),
    name: z.string().trim().min(1, 'Vehicle name is required.'),
    type: optionalText,
    region: optionalText,
    maximumLoadCapacity: positiveDecimal,
    odometer: z.coerce.number().min(0, 'Odometer cannot be negative.'),
    acquisitionCost: z.coerce.number().min(0, 'Acquisition cost cannot be negative.'),
    status: optionalText
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});

export const updateVehicleSchema = z.object({
  body: z.object({
    registrationNumber: z.string().trim().min(1).optional(),
    name: z.string().trim().min(1).optional(),
    type: optionalText,
    region: optionalText,
    maximumLoadCapacity: positiveDecimal.optional(),
    odometer: z.coerce.number().min(0).optional(),
    acquisitionCost: z.coerce.number().min(0).optional(),
    status: optionalText
  }).refine(
    body => Object.keys(body).length > 0,
    { message: 'At least one field must be provided for update.' }
  ),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});
