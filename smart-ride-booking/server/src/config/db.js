import mongoose from 'mongoose';
import { config } from './index.js';

mongoose.set('strictQuery', true);

export async function connectDatabase() {
  if (config.dbMode === 'memory') {
    console.info('[db] MODE: in-memory (set MONGO_URI to use MongoDB)');
    return { mode: 'memory' };
  }

  try {
    await mongoose.connect(config.mongoUri, {
      dbName: config.dbName,
      serverSelectionTimeoutMS: 8000,
    });
    console.info('[db] MODE: mongodb — connected');
    return { mode: 'mongo' };
  } catch (error) {
    console.error('[db] MongoDB connection failed:', error.message);
    if (config.isProd) throw error;
    console.warn('[db] Falling back to in-memory mode for local development');
    config.dbMode = 'memory';
    return { mode: 'memory' };
  }
}

export async function closeDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}
