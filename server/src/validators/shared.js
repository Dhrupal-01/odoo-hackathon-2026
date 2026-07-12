import { z } from 'zod';

function isValidDateInput(value) {
  return !Number.isNaN(new Date(value).getTime());
}

export const optionalText = z.string().trim().min(1).optional();

export const dateInput = z.string().trim().min(1, 'A valid date is required.').refine(
  isValidDateInput,
  'A valid date is required.'
);

export const optionalDateInput = dateInput.optional();
