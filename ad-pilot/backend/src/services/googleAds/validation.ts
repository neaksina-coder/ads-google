import { createError } from '../../middleware/errorHandler';

// Valid Google Ads currency codes
export const VALID_CURRENCIES = [
  'AED', 'ARS', 'AUD', 'BDT', 'BHD', 'BRL', 'CAD', 'CHF', 'CLP', 'CNY', 'COP', 'CZK',
  'DKK', 'DZD', 'EGP', 'EUR', 'GBP', 'HKD', 'HUF', 'IDR', 'ILS', 'INR', 'JPY', 'KES',
  'KRW', 'KWD', 'MXN', 'MYR', 'NGN', 'NOK', 'NZD', 'OMR', 'PEN', 'PHP', 'PKR', 'PLN',
  'QAR', 'RON', 'RUB', 'SAR', 'SEK', 'SGD', 'THB', 'TRY', 'TWD', 'USD', 'VEF', 'VND',
  'ZAR',
];

// Valid Google Ads timezones (common subset)
export const VALID_TIMEZONES = [
  'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
  'America/Anchorage', 'America/Honolulu', 'America/Phoenix', 'America/Toronto',
  'America/Vancouver', 'America/Mexico_City', 'America/Sao_Paulo', 'America/Buenos_Aires',
  'America/Bogota', 'America/Lima', 'America/Santiago',
  'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid', 'Europe/Rome',
  'Europe/Amsterdam', 'Europe/Brussels', 'Europe/Vienna', 'Europe/Zurich', 'Europe/Stockholm',
  'Europe/Oslo', 'Europe/Copenhagen', 'Europe/Helsinki', 'Europe/Dublin', 'Europe/Lisbon',
  'Europe/Prague', 'Europe/Warsaw', 'Europe/Budapest', 'Europe/Bucharest', 'Europe/Sofia',
  'Europe/Athens', 'Europe/Istanbul', 'Europe/Moscow', 'Europe/Kiev',
  'Asia/Tokyo', 'Asia/Seoul', 'Asia/Shanghai', 'Asia/Beijing', 'Asia/Hong_Kong',
  'Asia/Singapore', 'Asia/Bangkok', 'Asia/Phnom_Penh', 'Asia/Ho_Chi_Minh', 'Asia/Jakarta',
  'Asia/Kuala_Lumpur', 'Asia/Manila', 'Asia/Taipei', 'Asia/Mumbai', 'Asia/Kolkata',
  'Asia/Delhi', 'Asia/Karachi', 'Asia/Dhaka', 'Asia/Colombo', 'Asia/Kathmandu',
  'Asia/Dubai', 'Asia/Muscat', 'Asia/Qatar', 'Asia/Kuwait', 'Asia/Riyadh',
  'Asia/Jerusalem', 'Asia/Baghdad', 'Asia/Tehran',
  'Australia/Sydney', 'Australia/Melbourne', 'Australia/Brisbane', 'Australia/Perth',
  'Australia/Adelaide', 'Australia/Darwin', 'Australia/Hobart',
  'Pacific/Auckland', 'Pacific/Fiji', 'Pacific/Guam', 'Pacific/Honolulu',
  'Africa/Johannesburg', 'Africa/Cairo', 'Africa/Lagos', 'Africa/Nairobi',
  'Atlantic/Reykjavik',
];


export function validateCurrencyCode(currency: string): void {
  if (!currency || typeof currency !== 'string') {
    throw createError('Currency code is required', 400, 'INVALID_CURRENCY');
  }
  const normalized = currency.toUpperCase().trim();
  if (!VALID_CURRENCIES.includes(normalized)) {
    throw createError(
      `Invalid currency code: ${currency}. Please use a valid ISO 4217 currency code.`,
      400,
      'INVALID_CURRENCY'
    );
  }
}

export function validateTimezone(timezone: string): void {
  if (!timezone || typeof timezone !== 'string') {
    throw createError('Timezone is required', 400, 'INVALID_TIMEZONE');
  }
  if (!VALID_TIMEZONES.includes(timezone)) {
    throw createError(
      `Invalid timezone: ${timezone}. Please select a valid IANA timezone identifier.`,
      400,
      'INVALID_TIMEZONE'
    );
  }
}

export function validateAccountName(name: string): void {
  if (!name || typeof name !== 'string') {
    throw createError('Account name is required', 400, 'INVALID_ACCOUNT_NAME');
  }
  const trimmed = name.trim();
  if (trimmed.length === 0) {
    throw createError('Account name cannot be empty', 400, 'INVALID_ACCOUNT_NAME');
  }
  if (trimmed.length > 255) {
    throw createError('Account name must be 255 characters or less', 400, 'INVALID_ACCOUNT_NAME');
  }
}

export function validateFinalUrl(finalUrl: string): void {
  if (!finalUrl || typeof finalUrl !== 'string') {
    throw createError('Final URL is required.', 400, 'INVALID_URL');
  }

  let parsed: URL;
  try {
    parsed = new URL(finalUrl.trim());
  } catch {
    throw createError('Final URL must be a valid URL like https://example.com.', 400, 'INVALID_URL');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw createError('Final URL must start with http:// or https://.', 400, 'INVALID_URL');
  }

  if (!parsed.hostname) {
    throw createError('Final URL must include a host, e.g. https://example.com.', 400, 'INVALID_URL');
  }
}

export function assertTestModeManagerOnly(managerCustomerId: string): void {
  if (!managerCustomerId || !managerCustomerId.trim()) {
    throw createError('managerCustomerId is required', 400, 'MISSING_PARAM');
  }
}

export function assertNeverBillingSetup(payload: Record<string, unknown>): void {
  // Ensure no billing setup is attempted in this feature
  const forbiddenKeys = [
    'billingSetup',
    'billingAccount',
    'paymentsAccount',
    'paymentsProfile',
    'invoice',
    'billing',
  ];

  const hasBillingKeys = forbiddenKeys.some(
    (key) => key in payload || JSON.stringify(payload).toLowerCase().includes(key.toLowerCase())
  );

  if (hasBillingKeys) {
    throw createError(
      'Billing setup is not allowed in test account creation. This feature is for test accounts only.',
      403,
      'BILLING_NOT_ALLOWED'
    );
  }
}
