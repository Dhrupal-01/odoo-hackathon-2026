import { z } from 'zod';

const optionalText = z.string().trim().optional().transform(val => val === '' ? null : val);

export const driverListSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({
    status: optionalText,
    region: optionalText,
    licenseCategory: optionalText,
    search: optionalText
  }),
  params: z.object({}).default({})
});

export const driverIdSchema = z.object({
  body: z.object({}).default({}),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});

export const createDriverSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1, 'Driver name is required.'),
    licenseNumber: z.string().trim().min(1, 'Licence number is required.'),
    licenseCategory: optionalText,
    licenseExpiryDate: z.coerce.date(),
    contactNumber: optionalText,
    safetyScore: z.coerce.number().int().min(0).max(100).optional(),
    status: optionalText,
    region: optionalText
  }),
  query: z.object({}).default({}),
  params: z.object({}).default({})
});

export const updateDriverSchema = z.object({
  body: z.object({
    name: z.string().trim().min(1).optional(),
    licenseNumber: z.string().trim().min(1).optional(),
    licenseCategory: optionalText,
    licenseExpiryDate: z.coerce.date().optional(),
    contactNumber: optionalText,
    safetyScore: z.coerce.number().int().min(0).max(100).optional(),
    status: optionalText,
    region: optionalText
  }).refine(
    body => Object.keys(body).length > 0,
    { message: 'At least one field must be provided for update.' }
  ),
  query: z.object({}).default({}),
  params: z.object({
    id: z.coerce.number().int().positive()
  })
});
