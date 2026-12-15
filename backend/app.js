import express from 'express';
import cors from 'cors';
import { ensureDBConnected, getDBStatus } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import predictionRoutes from './routes/predictionRoutes.js';
import copilotRoutes from './routes/copilotRoutes.js';
import actionRoutes from './routes/actionRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

export const configureApiApp = (app) => {
  app.set('trust proxy', 1);

  const explicitFrontendOrigins = [process.env.CORS_ORIGINS, process.env.FRONTEND_URL]
    .filter(Boolean)
    .join(',')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
    .map((o) => (/^https?:\/\//i.test(o) ? o : `https://${o}`));

  const appUrlOrigins = (process.env.APP_URL || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter((o) => o && o !== 'MY_APP_URL')
    .map((o) => (/^https?:\/\//i.test(o) ? o : `https://${o}`));

  const isProduction = process.env.NODE_ENV === 'production';
  const defaultLocalOrigins = isProduction
    ? []
    : ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000', 'http://127.0.0.1:5173'];

  const allowedOrigins = new Set([...defaultLocalOrigins, ...explicitFrontendOrigins, ...appUrlOrigins]);
  const hasExplicitProductionCors = explicitFrontendOrigins.some(
    (o) => !/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(o)
  );

  app.use(
    cors({
      origin: (origin, cb) => {
        if (!origin) return cb(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.has(normalizedOrigin)) {
          return cb(null, true);
        }
        try {
          const hostname = new URL(normalizedOrigin).hostname;
          if (hostname.endsWith('.run.app')) {
            return cb(null, true);
          }
          if (!hasExplicitProductionCors && hostname.endsWith('.onrender.com')) {
            return cb(null, true);
          }
          if (!isProduction && (hostname === 'localhost' || hostname === '127.0.0.1')) {
            return cb(null, true);
          }
        } catch {
          const err = new Error('Invalid request origin.');
          err.statusCode = 403;
          return cb(err);
        }
        const err = new Error(`Origin ${normalizedOrigin} not allowed by CORS`);
        err.statusCode = 403;
        return cb(err);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', async (req, res) => {
    const forceRetry = req.query.retry === '1';
    await ensureDBConnected({ force: forceRetry });
    const dbStatus = getDBStatus();
    const geminiConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY.trim() !== '' &&
        process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      status: 'ok',
      dbConnected: dbStatus.connected,
      dbConfigured: dbStatus.configured,
      dbError: dbStatus.lastError,
      geminiConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/predictions', predictionRoutes);
  app.use('/api/copilot', copilotRoutes);
  app.use('/api/actions', actionRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
