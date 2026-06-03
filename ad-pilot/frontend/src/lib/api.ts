import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api',
  withCredentials: true,
});

function collectDetailMessages(value: unknown, out: string[] = []): string[] {
  if (!value || out.length >= 10) return out;

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed && !out.includes(trimmed)) out.push(trimmed);
    return out;
  }

  if (Array.isArray(value)) {
    value.forEach((item) => collectDetailMessages(item, out));
    return out;
  }

  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj['message'] === 'string') {
      collectDetailMessages(obj['message'], out);
    }
    if (typeof obj['errorMessage'] === 'string') {
      collectDetailMessages(obj['errorMessage'], out);
    }
    if (obj['errors']) {
      collectDetailMessages(obj['errors'], out);
    }
    if (obj['details']) {
      collectDetailMessages(obj['details'], out);
    }
    if (obj['fieldViolations']) {
      collectDetailMessages(obj['fieldViolations'], out);
    }
  }

  return out;
}

function extractDetailedMessage(errorResponse: unknown): string | undefined {
  const data = errorResponse as { error?: { details?: unknown[]; message?: string } } | undefined;
  const details = data?.error?.details;
  const messages = collectDetailMessages(details);
  const base = data?.error?.message?.trim();
  return messages.find((m) => m !== base && m.toLowerCase() !== 'request contains an invalid argument.');
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const detailed = extractDetailedMessage(error?.response?.data);
    const message =
      detailed ??
      error?.response?.data?.error?.message ??
      error?.response?.data?.message ??
      error?.message ??
      'Unknown error';
    const code =
      error?.response?.data?.error?.code ?? 'UNKNOWN';
    const enriched = new Error(message) as Error & {
      code: string;
      status: number;
      requestId?: string;
      details?: unknown;
    };
    enriched.code = code;
    enriched.status = error?.response?.status ?? 0;
    enriched.requestId = error?.response?.data?.error?.requestId;
    enriched.details = error?.response?.data?.error?.details;
    return Promise.reject(enriched);
  }
);

export default api;
