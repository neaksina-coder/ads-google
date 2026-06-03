import passport from 'passport';
import { Strategy as GoogleStrategy, Profile, VerifyCallback } from 'passport-google-oauth20';
import { env } from './env';
import User from '../models/User';

export interface SessionUser {
  _id: string;
  id: string;
  googleId: string;
  email: string;
  refreshToken: string;
  accessToken: string;
}

function toSessionUser(user: {
  _id?: unknown;
  id?: unknown;
  googleId?: unknown;
  email?: unknown;
  refreshToken?: unknown;
  accessToken?: unknown;
}): SessionUser {
  const id = String(user._id ?? user.id ?? '');

  return {
    _id: id,
    id,
    googleId: String(user.googleId ?? ''),
    email: String(user.email ?? ''),
    refreshToken: String(user.refreshToken ?? ''),
    accessToken: String(user.accessToken ?? ''),
  };
}

passport.use(
  new GoogleStrategy(
    {
      clientID: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
      callbackURL: env.GOOGLE_REDIRECT_URI,
    },
    async (
      accessToken: string,
      refreshToken: string,
      profile: Profile,
      done: VerifyCallback
    ) => {
      try {
        const email = profile.emails?.[0]?.value ?? '';
        let user = await User.findOne({ googleId: profile.id });
        if (!user) {
          user = await User.create({
            googleId: profile.id,
            email,
            refreshToken: refreshToken ?? '',
            accessToken,
          });
        } else {
          if (refreshToken) user.refreshToken = refreshToken;
          user.accessToken = accessToken;
          await user.save();
        }
        return done(null, user);
      } catch (err) {
        return done(err as Error);
      }
    }
  )
);

passport.serializeUser((user: Express.User, done) => {
  done(null, toSessionUser(user as SessionUser));
});

passport.deserializeUser(async (user: SessionUser | string, done) => {
  if (typeof user === 'string') {
    done(null, null);
    return;
  }

  done(null, user);
});
