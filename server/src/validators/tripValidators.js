import { z } from 'zod';

const positiveDecimal = z.coerce.number().positive('Value must be greater than zero.');
const optionalText = z.string().trim().optional().transform(val => val === '' ? null : val);

export const tripListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    status: optionalText,
    search: optionalText
  }),
  params: z.object({}).default({})
});

export const tripIdSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});

export const createTripSchema = z.object({
  body: z.object({
    tripNumber: optionalText,
    source: z.string().trim().min(1, 'Source is required.'),
    destination: z.string().trim().min(1, 'Destination is required.'),
    cargoWeight: positiveDecimal,
    plannedDistance: positiveDecimal,
    vehicleId: z.coerce.number().int().positive(),
    driverId: z.coerce.number().int().positive()
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});

export const completeTripSchema = z.object({
  body: z.object({
    actualDistance: z.coerce.number().positive().optional(),
    finalOdometer: z.coerce.number().min(0).optional(),
    revenue: z.coerce.number().min(0).optional()
  }),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});
