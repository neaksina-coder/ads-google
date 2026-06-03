import express from 'express';
import cors from 'cors';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import passport from 'passport';
import { env } from './config/env';
import { mongoConnected } from './config/db';
import { errorHandler } from './middleware/errorHandler';
import authRouter from './routes/auth';
import googleAdsRouter from './routes/googleAds';
import youtubeRouter from './routes/youtube';
import campaignRecordsRouter from './routes/campaignRecords';
import apiLogsRouter from './routes/apiLogs';
import complianceRouter from './routes/compliance';

import './config/passport';

export function createApp(): express.Express {
  const app = express();

  const allowedOrigins = [env.FRONTEND_URL];
  if (env.NODE_ENV !== 'production') {
    allowedOrigins.push('http://localhost:5173');
  }

  app.use(cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  }));

  const cookieSecure = env.NODE_ENV === 'production' || env.FRONTEND_URL.startsWith('https://');
  const cookieSameSite = cookieSecure ? 'none' : 'lax';

  if (cookieSecure) {
    app.set('trust proxy', 1);
  }

  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  const sessionOptions: session.SessionOptions = {
    secret: env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    proxy: cookieSecure,
    cookie: {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: cookieSameSite,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    },
  };

  if (mongoConnected && env.NODE_ENV !== 'test') {
    sessionOptions.store = MongoStore.create({ mongoUrl: env.MONGODB_URI });
  }

  app.use(session(sessionOptions));

  app.use(passport.initialize());
  app.use(passport.session());

  app.use('/api/auth', authRouter);
  app.use('/api/google-ads', googleAdsRouter);
  app.use('/api/youtube', youtubeRouter);
  app.use('/api/campaign-records', campaignRecordsRouter);
  app.use('/api/api-logs', apiLogsRouter);
  app.use('/api/compliance', complianceRouter);

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'AdsFlow API',
      environment: env.NODE_ENV || 'development',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      features: {
        testMode: env.GOOGLE_ADS_TEST_MODE,
        basicAccessApproved: env.BASIC_ACCESS_APPROVED,
        oauthEnabled: true,
        apiLoggingEnabled: true,
      },
    });
  });

  app.use(errorHandler);

  return app;
}
