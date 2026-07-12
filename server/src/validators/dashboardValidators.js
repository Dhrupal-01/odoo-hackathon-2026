import { z } from 'zod';

const optionalFilter = z.string().trim().min(1).optional();

export const dashboardFilterSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    type: optionalFilter,
    status: optionalFilter,
    region: optionalFilter
  }),
  params: z.object({}).default({})
});
