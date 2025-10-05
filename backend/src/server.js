import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';

import { router as authRoutes } from './routes/authRoutes.js';
import { router as userRoutes } from './routes/userRoutes.js';
import { router as courseRoutes } from './routes/courseRoutes.js';
import { router as lessonRoutes } from './routes/lessonRoutes.js';
import { router as enrollRoutes } from './routes/enrollRoutes.js';
import { errorHandler, notFoundHandler } from './utils/error.js';

const app = express();

// Open CORS during judging
app.use(cors({ origin: true, credentials: true }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Rate limit: 60 req/min/user (per IP here). For authenticated, we key in middleware.
const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return res.status(429).json({ error: { code: 'RATE_LIMIT' } });
  }
});
app.use(globalRateLimiter);

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));
// API index
app.get('/api', (req, res) => {
  res.json({
    ok: true,
    message: 'Skillion LMS API',
    endpoints: [
      '/api/health',
      '/api/auth/register',
      '/api/auth/login',
      '/api/courses',
      '/api/users/me'
    ]
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/lessons', lessonRoutes);
app.use('/api/enrollments', enrollRoutes);

// 404 and error
app.use(notFoundHandler);
app.use(errorHandler);

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/skillion';
const PORT = process.env.PORT || 4000;

mongoose
  .connect(MONGO_URI, { dbName: 'skillion' })
  .then(() => {
    app.listen(PORT, () => console.log(`API listening on :${PORT}`));
  })
  .catch((err) => {
    console.error('Mongo connection error', err);
    process.exit(1);
  });


