import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { errorHandler } from './middleware/errorHandler.middleware';
import { logger } from './utils/logger.utils';
import { validateEnv } from './utils/env.utils';

// Validate required environment variables
validateEnv();

// Module Routes (Modular Monolith)
import authRoutes from './modules/auth/auth.routes';
import userRoutes from './modules/user/user.routes';
import practiceCaseRoutes from './modules/practice/practiceCase.routes';
import attemptRoutes from './modules/practice/attempt.routes';
import taxRoutes from './modules/tax/tax.routes';
import gstRoutes from './modules/gst/gst.routes';
import recommendationRoutes from './modules/recommendation/recommendation.routes';
import contentRoutes from './modules/content/content.routes';
import reportRoutes from './modules/report/report.routes';
import adminRoutes from './modules/admin/admin.routes';
import leaderboardRoutes from './modules/gamification/leaderboard.routes';
import mlRoutes from './modules/ml/ml.routes';
import simulationRoutes from './modules/simulation/simulation.routes';
import challengeRoutes from './modules/challenge/challenge.routes';
import learningPathRoutes from './modules/learningPath/learningPath.routes';

export function createApp() {
  const app = express();

  // ─── Security Middleware ───────────────────────────────────────────────────
  app.use(helmet());
  const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map(origin => origin.trim());
  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }));

  // ─── Rate Limiting ────────────────────────────────────────────────────────
  const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { success: false, message: 'Too many requests, please try again later.' },
  });
  app.use(globalLimiter);

  // ─── General Middleware ───────────────────────────────────────────────────
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));

  // ─── Static Files (PDF reports) ───────────────────────────────────────────
  app.use('/reports', express.static(path.join(__dirname, '..', 'uploads', 'reports')));

  // ─── API Routes ────────────────────────────────────────────────────────────
  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/practice-cases', practiceCaseRoutes);
  app.use('/api/attempts', attemptRoutes);
  app.use('/api/tax', taxRoutes);
  app.use('/api/gst', gstRoutes);
  app.use('/api/recommendations', recommendationRoutes);
  app.use('/api', contentRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/leaderboard', leaderboardRoutes);
  app.use('/api/ml', mlRoutes);
  app.use('/api/simulation', simulationRoutes);
  app.use('/api/challenges', challengeRoutes);
  app.use('/api/learning-paths', learningPathRoutes);

  // ─── Health Check ──────────────────────────────────────────────────────────
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
  });

  // ─── 404 Handler ──────────────────────────────────────────────────────────
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  // ─── Error Handler ────────────────────────────────────────────────────────
  app.use(errorHandler);

  return app;
}

export const app = createApp();
