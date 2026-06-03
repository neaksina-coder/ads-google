function backendBaseUrl(): string {
  return (
    import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') ??
    import.meta.env.VITE_API_BASE_URL?.replace(/\/api\/?$/, '') ??
    ''
  );
}

export function googleAuthStartUrl(): string {
  const backend = backendBaseUrl();

  if (backend) {
    return `${backend}/api/auth/google/start`;
  }

  return '/api/auth/google/start';
}

export function devLoginStartUrl(): string {
  const backend = backendBaseUrl();

  if (backend) {
    return `${backend}/api/auth/dev-login`;
  }

  return '/api/auth/dev-login';
}
