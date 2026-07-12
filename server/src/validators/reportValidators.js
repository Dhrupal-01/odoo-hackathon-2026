import { z } from 'zod';

export const fleetReportSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});

export const vehicleReportSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});
