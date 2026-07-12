import crypto from 'crypto';
import config from '../config/env.js';
import AppError from '../errors/AppError.js';

function base64UrlEncode(value) {
  return Buffer.from(value)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padding = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(`${normalized}${padding}`, 'base64').toString('utf8');
}

function parseExpiryToSeconds(rawValue) {
  const match = /^(\d+)([smhd])$/i.exec(rawValue.trim());

  if (!match) {
    throw new Error('JWT_EXPIRES_IN must use the format <number><s|m|h|d>, for example 8h.');
  }

  const value = Number(match[1]);
  const unit = match[2].toLowerCase();
  const unitSeconds = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24
  };

  return value * unitSeconds[unit];
}

function createSignature(unsignedToken) {
  return crypto
    .createHmac('sha256', config.JWT_SECRET)
    .update(unsignedToken)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

export function signAuthToken(user) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresInSeconds = parseExpiryToSeconds(config.JWT_EXPIRES_IN);
  const payload = {
    sub: String(user.id),
    email: user.email,
    role: user.role,
    name: user.name,
    iat: issuedAt,
    exp: issuedAt + expiresInSeconds
  };

  const header = {
    alg: 'HS256',
    typ: 'JWT'
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const signature = createSignature(unsignedToken);

  return `${unsignedToken}.${signature}`;
}

export function verifyAuthToken(token) {
  if (!token) {
    throw new AppError('Authentication required.', 401);
  }

  const [encodedHeader, encodedPayload, signature] = token.split('.');
  if (!encodedHeader || !encodedPayload || !signature) {
    throw new AppError('Invalid authentication token.', 401);
  }

  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = createSignature(unsignedToken);
  const suppliedSignature = Buffer.from(signature);
  const trustedSignature = Buffer.from(expectedSignature);

  if (
    suppliedSignature.length !== trustedSignature.length ||
    !crypto.timingSafeEqual(suppliedSignature, trustedSignature)
  ) {
    throw new AppError('Invalid authentication token.', 401);
  }

  let payload;

  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new AppError('Invalid authentication token.', 401);
  }

  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw new AppError('Authentication token expired.', 401);
  }

  return payload;
}
