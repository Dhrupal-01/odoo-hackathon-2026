import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import config from '../config/env.js';
import { login, me } from '../controllers/authController.js';
import authenticate from '../middleware/authenticate.js';
import validateRequest from '../middleware/validate.js';
import { loginSchema } from '../validators/authValidators.js';

const router = Router();

const loginLimiter = rateLimit({
  windowMs: config.LOGIN_RATE_LIMIT_WINDOW_MS,
  max: config.LOGIN_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again later.',
    errors: [{ message: 'Login rate limit exceeded.' }]
  }
});

router.post('/login', loginLimiter, validateRequest(loginSchema), login);
router.get('/me', authenticate, me);

export default router;
