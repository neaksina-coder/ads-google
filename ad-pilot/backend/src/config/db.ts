import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env';

export let mongoConnected = false;

function isAtlasUri(uri: string): boolean {
  return uri.startsWith('mongodb+srv://');
}

export async function connectDB(): Promise<boolean> {
  if (isAtlasUri(env.MONGODB_URI)) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  try {
    await mongoose.connect(env.MONGODB_URI);
    mongoConnected = true;
    console.log('[db] Connected to MongoDB');
    return true;
  } catch (error) {
    if (isAtlasUri(env.MONGODB_URI) && error instanceof mongoose.Error.MongooseServerSelectionError) {
      mongoConnected = false;
      const atlasError = new Error(
        '[db] Failed to connect to MongoDB Atlas. Check that your current IP is whitelisted in Atlas and that the cluster is reachable.',
      );
      (atlasError as Error & { cause?: unknown }).cause = error;
      if (env.NODE_ENV === 'production') {
        throw atlasError;
      }

      console.warn(atlasError.message);
      return false;
    }

    mongoConnected = false;
    if (env.NODE_ENV === 'production') {
      throw error;
    }

    console.warn(`[db] MongoDB unavailable in ${env.NODE_ENV}; continuing with in-memory sessions for dev login.`);
    return false;
  }
}
