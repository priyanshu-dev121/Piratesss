import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import compression from 'compression';
import morgan from 'morgan';
import { env } from './config/env.js';
import { getDatabaseStatus } from './config/db.js';
import { apiLimiter } from './middleware/rateLimit.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict allow-list CORS with credentials for HTTP-only cookies
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());
  app.use(mongoSanitize());

  if (!env.isProduction) {
    app.use(morgan('dev'));
  }

  app.use('/api', apiLimiter);

  // Lightweight health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'pirates-esports-api', timestamp: new Date().toISOString() });
  });

  // Development-only database connectivity snapshot (disabled in production; use GET /api/admin/db-status)
  if (!env.isProduction) {
    app.get('/api/dev/db-status', (_req, res) => {
      res.json({ status: getDatabaseStatus() });
    });
  }

  // Mount API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/public', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  }, publicRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
