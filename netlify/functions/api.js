const serverless = require('serverless-http');

let cachedHandler = null;

exports.handler = async function handler(event, context) {
  // Allow Mongoose connection pool to stay open across warm invocations
  context.callbackWaitsForEmptyEventLoop = false;

  try {
    const { env } = require('../../server/src/config/env');
    const { connectDatabase } = require('../../server/src/config/db');
    await connectDatabase(env.MONGODB_URI);

    if (!cachedHandler) {
      const { app } = require('../../server/src/app');
      cachedHandler = serverless(app, {
        binary: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/octet-stream',
        ],
      });
    }

    if (event.path && event.path.startsWith('/.netlify/functions/api')) {
      event.path =
        event.path.replace(/^\/\.netlify\/functions\/api/, '/api') || '/api';
    }

    return await cachedHandler(event, context);
  } catch (error) {
    console.error('Netlify Function API error:', error.message);
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        success: false,
        message: error.message || 'Database or server configuration unavailable',
      }),
    };
  }
};
