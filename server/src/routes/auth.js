import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import config from '../config/env.js';
import { login, me, loginHandler, registerHandler } from '../controllers/authController.js';
import authenticate from '../middleware/authenticate.js';
import validateRequest from '../middleware/validate.js';
import { loginSchema } from '../validators/authValidators.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: config.LOGIN_RATE_LIMIT_WINDOW_MS || 900000,
  max: config.LOGIN_RATE_LIMIT_MAX || 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
    errors: [{ message: 'Login rate limit exceeded.' }]
  }
});

// Production DB routes
router.post('/prod/login', loginLimiter, validateRequest(loginSchema), login);
router.get('/me', authenticate, me);

// Local hackathon mock routes (used by client)
router.post('/login', loginHandler);
router.post('/register', registerHandler);

export default router;
