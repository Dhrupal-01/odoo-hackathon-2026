import dotenv from 'dotenv';
import path from 'path';
import { validateEnv } from '../validators/envValidator.js';

// Determine environment
const isVitest = process.env.VITEST === 'true';
const nodeEnv = process.env.NODE_ENV || (isVitest ? 'test' : 'development');

// Load environment variables from .env
if (nodeEnv !== 'production') {
  dotenv.config();
}

// Fallback for test mode to allow startup without database connection strings
const envToValidate = { ...process.env, NODE_ENV: nodeEnv };
if (nodeEnv === 'test' && !envToValidate.DATABASE_URL) {
  envToValidate.DATABASE_URL = 'mysql://odoo_app:dummy_password@localhost:3306/odoo_hackathon_dev';
}
if (nodeEnv === 'test' && !envToValidate.JWT_SECRET) {
  envToValidate.JWT_SECRET = 'test-jwt-secret-value-with-at-least-32-chars';
}
if (nodeEnv === 'test' && !envToValidate.JWT_EXPIRES_IN) {
  envToValidate.JWT_EXPIRES_IN = '8h';
}

const config = validateEnv(envToValidate);

if (!config) {
  if (nodeEnv === 'test') {
    // Inject defaults for tests to prevent exit
    process.exit(1);
  } else {
    console.error('CRITICAL: Invalid environment configuration. Server shutting down.');
    process.exit(1);
  }
}

export default config;
