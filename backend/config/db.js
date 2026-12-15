import mongoose from 'mongoose';

let pendingConnectPromise = null;
let listenersAttached = false;
let lastError = null;
let lastFailedAttemptAt = 0;

const RETRY_COOLDOWN_MS = 10000;

export const sanitizeDbError = (rawMessage = '') => {
  if (!rawMessage || typeof rawMessage !== 'string') return 'Database connection failed.';
  return rawMessage
    .replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, '[REDACTED_MONGODB_URI]')
    .trim();
};

export const isUriConfigured = (uri = process.env.MONGODB_URI) => {
  if (!uri || typeof uri !== 'string') return false;
  const trimmed = uri.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes('your_mongodb') ||
    trimmed.includes('<username>') ||
    trimmed.includes('<password>') ||
    trimmed.includes('<cluster>')
  ) {
    return false;
  }
  return trimmed.startsWith('mongodb://') || trimmed.startsWith('mongodb+srv://');
};

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    lastError = null;
  });

  mongoose.connection.on('reconnected', () => {
    lastError = null;
    console.log('[DB] MongoDB reconnected.');
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[DB] MongoDB disconnected.');
  });

  mongoose.connection.on('error', (err) => {
    lastError = sanitizeDbError(err?.message);
    console.error(`[DB] MongoDB connection error: ${lastError}`);
  });
};

export const connectDB = async ({ exitOnError = false } = {}) => {
  const rawUri = process.env.MONGODB_URI;
  const uri = typeof rawUri === 'string' ? rawUri.trim() : '';

  if (!isUriConfigured(uri)) {
    const msg = uri
      ? 'MONGODB_URI appears invalid or still uses placeholder values.'
      : 'MONGODB_URI is not configured in environment variables.';
    lastError = msg;
    if (exitOnError) {
      console.error(`[DB] ${msg}`);
      process.exit(1);
    }
    console.warn(`[DB] ${msg} Running without active database connection.`);
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    lastError = null;
    return true;
  }

  if (pendingConnectPromise) {
    return pendingConnectPromise;
  }

  attachConnectionListeners();

  pendingConnectPromise = (async () => {
    try {
      mongoose.set('strictQuery', true);
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      });
      lastError = null;
      lastFailedAttemptAt = 0;
      console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
      return true;
    } catch (error) {
      lastFailedAttemptAt = Date.now();
      lastError = sanitizeDbError(error?.message);
      console.error(`[DB] MongoDB connection error: ${lastError}`);
      if (exitOnError) {
        process.exit(1);
      }
      return false;
    } finally {
      pendingConnectPromise = null;
    }
  })();

  return pendingConnectPromise;
};

export const ensureDBConnected = async ({ force = false } = {}) => {
  if (mongoose.connection.readyState === 1) {
    return true;
  }
  if (!isUriConfigured()) {
    return false;
  }
  if (!force && lastFailedAttemptAt && Date.now() - lastFailedAttemptAt < RETRY_COOLDOWN_MS) {
    return false;
  }
  return connectDB({ exitOnError: false });
};

export const isDBConnected = () => mongoose.connection.readyState === 1;

export const getDBStatus = () => {
  const connected = isDBConnected();
  const configured = isUriConfigured();
  return {
    connected,
    configured,
    host: connected ? mongoose.connection.host : null,
    dbName: connected ? mongoose.connection.name : null,
    lastError: connected ? null : lastError,
  };
};
