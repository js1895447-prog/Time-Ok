import mongoose from 'mongoose';

// Reuse one connection across hot reloads (dev) and warm serverless invocations (prod).
const cached = global._mongooseCache || (global._mongooseCache = { conn: null, promise: null });
const CONNECTION_TIMEOUT_MS = 8000;

function waitForConnection() {
  const connection = mongoose.connection;
  if (connection.readyState === 1) return Promise.resolve(mongoose);

  return new Promise((resolve, reject) => {
    let timer;
    const cleanup = () => {
      clearTimeout(timer);
      connection.off('connected', onConnected);
      connection.off('error', onError);
    };
    const onConnected = () => {
      cleanup();
      resolve(mongoose);
    };
    const onError = (error) => {
      cleanup();
      reject(error);
    };

    connection.once('connected', onConnected);
    connection.once('error', onError);
    timer = setTimeout(() => {
      cleanup();
      reject(new Error('Timed out waiting for the MongoDB connection to recover.'));
    }, CONNECTION_TIMEOUT_MS);
  });
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not set. Copy .env.example to .env.local and add your connection string.');
  }

  if (mongoose.connection.readyState === 1) {
    cached.conn = mongoose;
    cached.promise = null;
    return mongoose;
  }

  if (cached.promise) return cached.promise;

  cached.conn = null;
  if (!cached.promise) {
    cached.promise = mongoose.connection.readyState === 2
      ? waitForConnection()
      : mongoose.connect(uri, { bufferCommands: false, serverSelectionTimeoutMS: CONNECTION_TIMEOUT_MS });
  }

  const pending = cached.promise;
  try {
    cached.conn = await pending;
    return cached.conn;
  } catch (err) {
    cached.conn = null;
    console.error('[MongoDB] connection failed', {
      name: err?.name,
      code: err?.code,
      message: String(err?.message || err).replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, '[redacted]'),
    });
    throw err;
  } finally {
    if (cached.promise === pending) cached.promise = null;
  }
}
