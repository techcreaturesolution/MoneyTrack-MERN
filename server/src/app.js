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

export function createApp(options = {}) {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: false,
      crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    })
  );
  const configuredOrigins = options.corsOrigins ?? env.CORS_ORIGINS ?? [];
  const nodeEnv = options.nodeEnv ?? env.NODE_ENV;
  const localDevOrigins =
    nodeEnv === 'production'
      ? []
      : [
          'http://localhost:5173',
          'http://127.0.0.1:5173',
          'http://localhost:4173',
          'http://127.0.0.1:4173',
        ];
  const allowedOrigins = Array.from(
    new Set(
      [...configuredOrigins, ...localDevOrigins]
        .map((o) => String(o).trim().replace(/\/+$/, ''))
        .filter(Boolean)
    )
  );

  const corsOptions = {
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.length === 0) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      return callback(null, allowedOrigins.includes(normalized));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204,
  };

  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));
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

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use((err, req, res, _next) => {
    console.error('[API Error]', err);
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  });

  return app;
}
