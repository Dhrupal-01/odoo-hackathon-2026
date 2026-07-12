import { z } from 'zod';

export const envSchema = z.object({
  PORT: z.string().transform(val => parseInt(val, 10)).default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  CLIENT_ORIGIN: z.string().url().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  RATE_LIMIT_WINDOW_MS: z.string().transform(val => parseInt(val, 10)).default('900000'),
  RATE_LIMIT_MAX: z.string().transform(val => parseInt(val, 10)).default('500'),
  LOGIN_RATE_LIMIT_WINDOW_MS: z.string().transform(val => parseInt(val, 10)).default('900000'),
  LOGIN_RATE_LIMIT_MAX: z.string().transform(val => parseInt(val, 10)).default('10'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters long'),
  JWT_EXPIRES_IN: z.string().min(2, 'JWT_EXPIRES_IN is required')
});

export function validateEnv(envObj) {
  const result = envSchema.safeParse(envObj);
  if (!result.success) {
    console.error('❌ Environment validation failed:');
    result.error.issues.forEach(issue => {
      console.error(`   - ${issue.path.join('.')}: ${issue.message}`);
    });
    return null;
  }
  return result.data;
}
