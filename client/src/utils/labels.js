export function humanizeToken(value, fallback = 'Not available') {
  if (!value) {
    return fallback;
  }

  return String(value)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map(token => token.charAt(0).toUpperCase() + token.slice(1))
    .join(' ');
}
