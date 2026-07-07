'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const config = require('./config');
const errorHandler = require('./middleware/errorHandler');

const userRoutes = require('./routes/userRoutes');
const chatRoutes = require('./routes/chatRoutes');
const roadmapRoutes = require('./routes/roadmapRoutes');
const quizRoutes = require('./routes/quizRoutes');
const noteRoutes = require('./routes/noteRoutes');
const resumeRoutes = require('./routes/resumeRoutes');
const progressRoutes = require('./routes/progressRoutes');

const app = express();

// Trust Render's reverse proxy (1 hop) so req.ip / rate limiter are correct.
app.set('trust proxy', 1);

// --- Security & parsing ----------------------------------------------------
app.use(helmet());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow non-browser (curl, server-to-server) and same-origin requests.
      if (!origin) return cb(null, true);
      if (config.clientOrigins.includes('*') || config.clientOrigins.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
  })
);
app.use(morgan(config.isProd ? 'tiny' : 'dev'));

// Coarse per-IP rate limit. 300 req / 15 min is plenty for a personal app.
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests, slow down.' },
  })
);

// --- Health & root ---------------------------------------------------------
app.get('/', (_req, res) => {
  res.json({
    name: 'SkillForge AI API',
    status: 'ok',
    docs: '/api',
    time: new Date().toISOString(),
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, uptime: process.uptime(), time: new Date().toISOString() });
});

// --- Resource routes -------------------------------------------------------
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/roadmaps', roadmapRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/progress', progressRoutes);

// --- 404 + error handler ---------------------------------------------------
app.use((req, res) => {
  res.status(404).json({ error: 'Not found', path: req.originalUrl });
});
app.use(errorHandler);

module.exports = app;
