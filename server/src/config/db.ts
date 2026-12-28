import mongoose from 'mongoose';
import { DATABASE_NAME, env } from './env.js';

const READY_STATE_LABELS: Record<number, string> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersAttached = false;

function attachConnectionListeners(): void {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('connected', () => {
    console.log(
      `[MongoDB] Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`
    );
  });

  mongoose.connection.on('reconnected', () => {
    console.log(`[MongoDB] Reconnected to "${mongoose.connection.name}"`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Connection lost / disconnected.');
  });

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Runtime error:', err.message);
  });
}

/**
 * Connects to MongoDB Atlas targeting the `pirates_esports` database.
 * Rejects immediately if MONGODB_URI is missing or connection fails so the server never starts degraded.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (!env.MONGODB_URI) {
    throw new Error(
      'MONGODB_URI is not configured. Copy .env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  try {
    const instance = await mongoose.connect(env.MONGODB_URI, {
      dbName: DATABASE_NAME,
      autoIndex: !env.isProduction,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });

    if (mongoose.connection.name !== DATABASE_NAME) {
      throw new Error(
        `Connected to unexpected database "${mongoose.connection.name}". Expected "${DATABASE_NAME}".`
      );
    }

    return instance;
  } catch (err) {
    const message = (err as Error).message || 'Unknown MongoDB connection error';
    throw new Error(`Failed to connect to MongoDB Atlas (${DATABASE_NAME}): ${message}`);
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Safe database health snapshot — never exposes MONGODB_URI or credentials.
 */
export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  return {
    connected: readyState === 1,
    readyState,
    state: READY_STATE_LABELS[readyState] ?? 'unknown',
    database: mongoose.connection.name || DATABASE_NAME,
    host: readyState === 1 ? mongoose.connection.host : null,
  };
}
