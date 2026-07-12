import { getDaysUntil } from './formatters';

export function getLicenceStatus(expiryDate) {
  const daysUntilExpiry = getDaysUntil(expiryDate);

  if (daysUntilExpiry === null) {
    return {
      tone: 'neutral',
      label: 'Expiry unavailable',
      daysUntilExpiry: null
    };
  }

  if (daysUntilExpiry < 0) {
    return {
      tone: 'error',
      label: `Expired ${Math.abs(daysUntilExpiry)} day${Math.abs(daysUntilExpiry) === 1 ? '' : 's'} ago`,
      daysUntilExpiry
    };
  }

  if (daysUntilExpiry === 0) {
    return {
      tone: 'warning',
      label: 'Expires today',
      daysUntilExpiry
    };
  }

  if (daysUntilExpiry <= 30) {
    return {
      tone: 'warning',
      label: `Valid for ${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}`,
      daysUntilExpiry
    };
  }

  return {
    tone: 'success',
    label: `Valid for ${daysUntilExpiry} day${daysUntilExpiry === 1 ? '' : 's'}`,
    daysUntilExpiry
  };
}
