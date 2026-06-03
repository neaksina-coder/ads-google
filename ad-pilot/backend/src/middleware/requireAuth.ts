import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler';

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (req.isAuthenticated && req.isAuthenticated()) {
    return next();
  }
  next(createError('Not authenticated', 401, 'UNAUTHENTICATED'));
}
