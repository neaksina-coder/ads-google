import { env } from '../../config/env';
import { createError } from '../../middleware/errorHandler';

interface TokenResponse {
  access_token: string;
  expires_in: number;
  token_type: string;
}

const tokenCache = new Map<string, { accessToken: string; expiresAt: number }>();

export async function getAccessToken(refreshToken: string): Promise<string> {
  const cached = tokenCache.get(refreshToken);
  if (cached && Date.now() < cached.expiresAt - 60_000) {
    return cached.accessToken;
  }

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    client_secret: env.GOOGLE_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });

  if (!response.ok) {
    const body = await response.text();
    throw createError(`Failed to refresh access token: ${body}`, 401, 'GOOGLE_AUTH_ERROR');
  }

  const data = (await response.json()) as TokenResponse;
  tokenCache.set(refreshToken, {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
  });

  return data.access_token;
}
