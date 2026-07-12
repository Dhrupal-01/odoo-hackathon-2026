import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';
import config from './config/env.js';
import notFoundMiddleware from './middleware/notFound.js';
import errorMiddleware from './middleware/error.js';
import healthRouter from './routes/health.js';

const app = express();

// 1. Security headers
app.use(helmet());

// 2. Controlled CORS
app.use(cors({
  origin: config.CLIENT_ORIGIN,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 3. Logger (disabled in test mode to clean up test output)
if (config.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 4. Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 5. Rate limiting for all endpoints under /api
const limiter = rateLimit({
  windowMs: config.RATE_LIMIT_WINDOW_MS,
  max: config.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Rate limit exceeded. Please retry after some time.',
    errors: [{ message: 'Too many requests' }]
  }
});
app.use('/api', limiter);

// 6. Routes
app.use('/api/health', healthRouter);

// 7. Route not found (404) fallback
app.use(notFoundMiddleware);

// 8. Global error handling
app.use(errorMiddleware);

export default app;
