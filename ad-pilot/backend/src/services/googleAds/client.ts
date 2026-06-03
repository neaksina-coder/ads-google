import { env } from '../../config/env';
import { getAccessToken } from './auth';
import { AppError, createError } from '../../middleware/errorHandler';

const ADS_API_BASE = 'https://googleads.googleapis.com/v24';

export interface AdsRequestOptions {
  refreshToken: string;
  loginCustomerId?: string;
}

export interface AdsResponse<T = unknown> {
  data: T;
  requestId?: string;
}

interface GoogleAdsApiErrorBody {
  error?: {
    code?: number;
    message?: string;
    status?: string;
    details?: unknown[];
  };
}

async function adsRequest<T>(
  method: string,
  path: string,
  opts: AdsRequestOptions,
  body?: unknown
): Promise<AdsResponse<T>> {
  const accessToken = await getAccessToken(opts.refreshToken);
  const loginId = opts.loginCustomerId?.trim();

  const headers: Record<string, string> = {
    Authorization: `Bearer ${accessToken}`,
    'developer-token': env.GOOGLE_ADS_DEVELOPER_TOKEN,
    'Content-Type': 'application/json',
  };

  if (loginId) {
    headers['login-customer-id'] = loginId.replace(/-/g, '');
  }

  const response = await fetch(`${ADS_API_BASE}/${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const requestId = response.headers.get('request-id') ?? undefined;

  if (!response.ok) {
    let errorBody: GoogleAdsApiErrorBody = {};
    try {
      errorBody = (await response.json()) as typeof errorBody;
    } catch {
      // ignore parse error
    }

    const message = errorBody?.error?.message ?? `Google Ads API error ${response.status}`;
    const status = errorBody?.error?.status ?? '';

    let code = 'GOOGLE_ADS_ERROR';
    if (response.status === 403 || status === 'PERMISSION_DENIED') code = 'GOOGLE_ADS_PERMISSION_DENIED';
    else if (response.status === 429) code = 'GOOGLE_ADS_QUOTA_EXCEEDED';
    else if (response.status === 400) code = 'GOOGLE_ADS_VALIDATION_ERROR';

    const err = createError(message, response.status, code) as AppError;
    err.requestId = requestId;
    err.googleAdsCode = errorBody?.error?.code;
    err.googleAdsStatus = errorBody?.error?.status;
    err.googleAdsDetails = errorBody?.error?.details;
    err.googleAdsError = errorBody?.error;
    throw err;
  }

  const data = (await response.json()) as T;
  return { data, requestId };
}

export const adsGet = <T>(path: string, opts: AdsRequestOptions) =>
  adsRequest<T>('GET', path, opts);

export const adsPost = <T>(path: string, opts: AdsRequestOptions, body: unknown) =>
  adsRequest<T>('POST', path, opts, body);

export const adsPatch = <T>(path: string, opts: AdsRequestOptions, body: unknown) =>
  adsRequest<T>('PATCH', path, opts, body);
