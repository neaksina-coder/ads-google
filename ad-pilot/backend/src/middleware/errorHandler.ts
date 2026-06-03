import { Request, Response, NextFunction } from 'express';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  requestId?: string;
  googleAdsCode?: number;
  googleAdsStatus?: string;
  googleAdsDetails?: unknown[];
  googleAdsError?: {
    code?: number;
    message?: string;
    status?: string;
    details?: unknown[];
  };
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_SERVER_ERROR';

  const responseError: Record<string, unknown> = {
    code,
    message: err.message,
  };
  if (err.requestId) responseError.requestId = err.requestId;
  if (err.googleAdsCode !== undefined) responseError.googleAdsCode = err.googleAdsCode;
  if (err.googleAdsStatus) responseError.status = err.googleAdsStatus;
  if (err.googleAdsDetails) responseError.details = err.googleAdsDetails;

  // Log enriched JSON so Google Ads failures include full details/errors path.
  console.error(JSON.stringify({ error: responseError }, null, 2));

  res.status(status).json({ error: responseError });
}

export function createError(message: string, statusCode: number, code: string): AppError {
  const err = new Error(message) as AppError;
  err.statusCode = statusCode;
  err.code = code;
  return err;
}
