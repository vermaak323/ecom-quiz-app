const { env } = require('./src/config/env');
const { connectDatabase, disconnectDatabase } = require('./src/config/db');
const { app } = require('./src/app');

let server;

async function startServer() {
  try {
    await connectDatabase(env.MONGODB_URI);
    console.log('Connected to MongoDB');

    server = app.listen(env.PORT, () => {
      console.log(`CEC2001 MCQ Exam API listening on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await disconnectDatabase();
    process.exit(0);
  } catch (error) {
    console.error('Error during graceful shutdown:', error.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
