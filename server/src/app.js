const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const mongoose = require('mongoose');
const { env } = require('./config/env');
const examRoutes = require('./routes/examRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

function resolveCorsOrigin(corsOrigin) {
  if (!corsOrigin || corsOrigin === '*') {
    return '*';
  }
  const origins = corsOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  return origins.length === 1 ? origins[0] : origins;
}

function createApp() {
  const app = express();

  // Trust Vercel / reverse-proxy headers so rate-limiter reads client IP accurately
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: resolveCorsOrigin(env.CORS_ORIGIN),
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'x-faculty-pin'],
    })
  );
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/exam', examRoutes);
  app.use('/api/faculty', facultyRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

module.exports = {
  app,
  createApp,
};
