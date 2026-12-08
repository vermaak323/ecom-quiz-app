const mongoose = require('mongoose');
const { env } = require('./env');

// Cache connection across serverless warm invocations (e.g. Vercel)
const globalCache = globalThis.__cec2001MongooseCache || {
  conn: null,
  promise: null,
};
globalThis.__cec2001MongooseCache = globalCache;

/**
 * Establishes (or reuses a cached) MongoDB connection using Mongoose.
 * @param {string} [uri=env.MONGODB_URI]
 * @returns {Promise<typeof mongoose>}
 */
async function connectDatabase(uri = env.MONGODB_URI) {
  if (globalCache.conn && mongoose.connection.readyState === 1) {
    return globalCache.conn;
  }

  if (!globalCache.promise) {
    mongoose.set('strictQuery', true);
    globalCache.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((conn) => {
        globalCache.conn = conn;
        return conn;
      })
      .catch((err) => {
        globalCache.promise = null;
        throw err;
      });
  }

  return globalCache.promise;
}

/**
 * Gracefully closes the active MongoDB connection.
 */
async function disconnectDatabase() {
  globalCache.conn = null;
  globalCache.promise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
