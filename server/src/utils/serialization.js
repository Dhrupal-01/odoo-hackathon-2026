import { Prisma } from '@prisma/client';

function convertDecimal(value) {
  if (value instanceof Prisma.Decimal) {
    return Number(value.toString());
  }

  if (Array.isArray(value)) {
    return value.map(convertDecimal);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, nestedValue]) => [key, convertDecimal(nestedValue)])
    );
  }

  return value;
}

export function serializeData(data) {
  return convertDecimal(data);
}
