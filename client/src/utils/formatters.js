const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2
});

const NUMBER_FORMATTER = new Intl.NumberFormat('en-US', {
  maximumFractionDigits: 2
});

export function formatNumber(value, fallback = '0') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return NUMBER_FORMATTER.format(numericValue);
}

export function formatInteger(value, fallback = '0') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0
  }).format(numericValue);
}

export function formatCurrency(value, fallback = '$0.00') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return CURRENCY_FORMATTER.format(numericValue);
}

export function formatPercent(value, fallback = '0%') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return `${NUMBER_FORMATTER.format(numericValue)}%`;
}

export function formatDate(value, fallback = 'Not available') {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function formatDateTime(value, fallback = 'Not available') {
  if (!value) {
    return fallback;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return fallback;
  }

  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

export function getDaysUntil(dateValue) {
  if (!dateValue) {
    return null;
  }

  const targetDate = new Date(dateValue);
  if (Number.isNaN(targetDate.getTime())) {
    return null;
  }

  const now = new Date();
  const differenceInMs = targetDate.getTime() - now.getTime();
  return Math.ceil(differenceInMs / (1000 * 60 * 60 * 24));
}

export function formatWeightKg(value, fallback = '0 kg') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return `${formatNumber(numericValue)} kg`;
}

export function formatDistanceKm(value, fallback = '0 km') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return `${formatNumber(numericValue)} km`;
}

export function formatOdometer(value, fallback = '0 km') {
  const numericValue = Number(value);

  if (!Number.isFinite(numericValue)) {
    return fallback;
  }

  return `${formatNumber(numericValue)} km`;
}
