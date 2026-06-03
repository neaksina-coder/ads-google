import { Router, Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { env } from '../config/env';
import { requireAuth } from '../middleware/requireAuth';
import { SessionUser } from '../config/passport';
import User from '../models/User';

const router:Router = Router();
const DEV_USER_OBJECT_ID = '64b64b64b64b64b64b64b64b';

router.get('/dev-login', async (req: Request, res: Response, next: NextFunction) => {
  if (env.NODE_ENV === 'production' || !env.ENABLE_DEV_LOGIN) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
    return;
  }

  try {
    let sessionUser: SessionUser = {
      _id: DEV_USER_OBJECT_ID,
      id: DEV_USER_OBJECT_ID,
      googleId: 'dev-local-user',
      email: 'demo@neaksina.site',
      refreshToken: 'dev-refresh-token',
      accessToken: 'dev-access-token',
    };

    if (String(env.NODE_ENV) !== 'production') {
      try {
        const user = await User.findOneAndUpdate(
          { googleId: 'dev-local-user' },
          {
            googleId: 'dev-local-user',
            email: 'demo@neaksina.site',
            refreshToken: 'dev-refresh-token',
            accessToken: 'dev-access-token',
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        if (user) {
          sessionUser = {
            _id: String(user._id),
            id: String(user._id),
            googleId: user.googleId,
            email: user.email,
            refreshToken: user.refreshToken,
            accessToken: user.accessToken,
          };
        }
      } catch {
        // Ignore database errors in local dev login fallback.
      }
    }

    req.login(sessionUser, (err) => {
      if (err) return next(err);
      res.redirect(`${env.FRONTEND_URL}/auth/callback`);
    });
  } catch (err) {
    next(err);
  }
});

router.get(
  '/google/start',
  passport.authenticate('google', {
    scope: [
      'profile',
      'email',
      'https://www.googleapis.com/auth/adwords',
      'https://www.googleapis.com/auth/youtube',
    ],
    includeGrantedScopes: true,
    accessType: 'offline',
    prompt: 'consent',
  })
);

router.get(
  '/google/callback',
  passport.authenticate('google', { failureRedirect: `${env.FRONTEND_URL}/auth/error` }),
  (_req: Request, res: Response) => {
    res.redirect(`${env.FRONTEND_URL}/auth/callback`);
  }
);

router.post('/logout', (req: Request, res: Response, next: NextFunction) => {
  req.logout((err: Error | null) => {
    if (err) return next(err);
    res.json({ success: true });
  });
});

router.get('/me', requireAuth, (req: Request, res: Response) => {
  const user = req.user as SessionUser;
  res.json({
    id: String(user._id),
    email: user.email,
    googleId: user.googleId,
  });
});

export default router;
