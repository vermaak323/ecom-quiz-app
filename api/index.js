let cachedApp = null;

/**
 * Vercel Serverless Function entrypoint for all /api/* routes.
 * Ensures MongoDB is connected (using cached connection) and waits for Express
 * to finish writing the HTTP response before resolving.
 */
module.exports = async function handler(req, res) {
  try {
    const { env } = require('../server/src/config/env');
    const { connectDatabase } = require('../server/src/config/db');
    if (!cachedApp) {
      const { app } = require('../server/src/app');
      cachedApp = app;
    }

    await connectDatabase(env.MONGODB_URI);

    if (req.url && !req.url.startsWith('/api')) {
      req.url = `/api${req.url.startsWith('/') ? '' : '/'}${req.url}`;
    }

    await new Promise((resolve, reject) => {
      res.on('finish', resolve);
      res.on('close', resolve);
      res.on('error', reject);
      cachedApp(req, res);
    });
  } catch (error) {
    console.error('Serverless API error:', error.message);
    if (!res.headersSent) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          success: false,
          message: error.message || 'Database or server configuration unavailable',
        })
      );
    }
  }
};
