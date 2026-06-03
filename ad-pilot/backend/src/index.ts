import 'dotenv/config';
import { connectDB, mongoConnected } from './config/db';
import { env } from './config/env';
import { createApp } from './app';

async function startServer(): Promise<void> {
  try {
    await connectDB();

    const app = createApp();
    app.listen(env.PORT, () => {
      console.log(`[server] AdsFlow backend running on port ${env.PORT}`);
      console.log(`[server] MongoDB connected: ${mongoConnected}`);
      console.log(`[server] TEST_MODE=${env.GOOGLE_ADS_TEST_MODE} | BASIC_ACCESS_APPROVED=${env.BASIC_ACCESS_APPROVED}`);
    });
  } catch (error) {
    console.error('[server] Failed to start backend');
    console.error(error);
    console.error('[server] Check that MONGODB_URI is correct and MongoDB is running.');
    console.error('[server] If you are using MongoDB Atlas, whitelist your current IP address in the Atlas network access list.');
    process.exit(1);
  }
}

startServer();
