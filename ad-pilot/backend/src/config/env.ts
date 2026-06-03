type NodeEnv = 'development' | 'production' | 'test';

function stripInlineComment(raw: string): string {
  const hashIndex = raw.indexOf('#');
  const candidate = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;
  return candidate.trim();
}

function required(name: string): string {
  const value = process.env[name];
  const sanitized = value ? stripInlineComment(value) : '';
  if (!sanitized) {
    throw new Error(`[env] Missing required environment variable: ${name}`);
  }
  return sanitized;
}

function optional(name: string, fallback: string): string {
  const value = process.env[name];
  const sanitized = value ? stripInlineComment(value) : '';
  if (!sanitized) return fallback;
  return sanitized;
}

function bool(name: string, fallback = false): boolean {
  const value = process.env[name];
  if (!value || value.trim() === '') return fallback;
  return value.toLowerCase() === 'true';
}

function num(name: string, fallback: number): number {
  const value = process.env[name];
  if (!value || value.trim() === '') return fallback;
  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    throw new Error(`[env] Invalid number for ${name}: "${value}"`);
  }
  return parsed;
}

export const env = {
  NODE_ENV: optional('NODE_ENV', 'development') as NodeEnv,
  PORT: num('PORT', 5000),

  MONGODB_URI: required('MONGODB_URI'),
  SESSION_SECRET: required('SESSION_SECRET'),

  FRONTEND_URL: required('FRONTEND_URL').replace(/\/$/, ''),

  GOOGLE_CLIENT_ID: required('GOOGLE_CLIENT_ID'),
  GOOGLE_CLIENT_SECRET: required('GOOGLE_CLIENT_SECRET'),
  GOOGLE_REDIRECT_URI: required('GOOGLE_REDIRECT_URI'),

  GOOGLE_ADS_DEVELOPER_TOKEN: required('GOOGLE_ADS_DEVELOPER_TOKEN'),

  GOOGLE_ADS_TEST_MODE: bool('GOOGLE_ADS_TEST_MODE', true),
  BASIC_ACCESS_APPROVED: bool('BASIC_ACCESS_APPROVED', false),
  ENABLE_DEV_LOGIN: bool('ENABLE_DEV_LOGIN', false),

  TOKEN_ENCRYPTION_KEY: required('TOKEN_ENCRYPTION_KEY'),
};
