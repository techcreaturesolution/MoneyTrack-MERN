import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import authRoutes from './routes/auth.js';
import plansRoutes from './routes/plans.js';
import historyRoutes from './routes/history.js';
import remindersRoutes from './routes/reminders.js';
import adsRoutes from './routes/ads.js';

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: false }));
  const allowedOrigins = Array.from(
    new Set(
      [...(env.CORS_ORIGINS || []), 'http://localhost:5173', 'http://127.0.0.1:5173'].filter(Boolean)
    )
  );

  app.use(
    cors({
      origin: allowedOrigins.length > 0 ? allowedOrigins : true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 240,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.get('/api/health', (req, res) => {
    res.json({ ok: true, service: 'moneytrack-mern-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/plans', plansRoutes);
  app.use('/api/history', historyRoutes);
  app.use('/api/reminders', remindersRoutes);
  app.use('/api/ads', adsRoutes);

  app.use((err, req, res, _next) => {
    console.error('[API Error]', err);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
