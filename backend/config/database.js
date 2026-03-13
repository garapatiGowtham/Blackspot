const mongoose = require('mongoose');

let connectionPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured.');
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(process.env.MONGODB_URI)
      .then((connection) => {
        console.log('✅ MongoDB Connected Successfully');
        return connection;
      })
      .catch((error) => {
        connectionPromise = null;
        console.error('❌ MongoDB Connection Error:', error);
        throw error;
      });
  }

  return connectionPromise;
}

module.exports = { connectDatabase };
