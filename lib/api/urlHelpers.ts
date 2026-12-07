const PRODUCTION_API_URL = 'https://api.advocateonrecordtushargarg.com/api';
const LOCAL_BACKEND_PORT = process.env.NEXT_PUBLIC_LOCAL_API_PORT || '3001';

export function normalizeApiUrl(url: string): string {
  return url
    .trim()
    .replace(/^['"]+|['"]+$/g, '')
    .trim()
    .replace(
      /^http:\/\/api\.advocateonrecordtushargarg\.com/i,
      'https://api.advocateonrecordtushargarg.com',
    )
    .replace(/\/+$/, '');
}

function isValidHttpUrl(value?: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local')
  ) {
    return true;
  }

  // Allow LAN / private IPv4 access during local development (e.g. 192.168.x.x)
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) {
    return true;
  }

  return false;
}

/**
 * Resolves the active backend API base URL for local dev vs production server.
 * On the server (SSR / `next build`), always guarantees a valid absolute http(s) URL
 * so Axios / fetch never throws `ERR_INVALID_URL`.
 */
export function resolveEnvironmentApiUrl(fallbackProdUrl?: string): string {
  const normalizedEnv = process.env.NEXT_PUBLIC_API_URL
    ? normalizeApiUrl(process.env.NEXT_PUBLIC_API_URL)
    : '';
  const normalizedFallback = fallbackProdUrl ? normalizeApiUrl(fallbackProdUrl) : '';
  const safeProdUrl = isValidHttpUrl(normalizedFallback)
    ? normalizedFallback
    : PRODUCTION_API_URL;

  if (typeof window !== 'undefined') {
    if (isValidHttpUrl(normalizedEnv) || normalizedEnv.startsWith('/')) {
      return normalizedEnv;
    }

    const hostname = window.location.hostname;
    if (isLocalHostname(hostname)) {
      const targetHost = hostname === '::1' || hostname === '[::1]' ? 'localhost' : hostname;
      return `http://${targetHost}:${LOCAL_BACKEND_PORT}/api`;
    }

    if (normalizedFallback.startsWith('/')) {
      return normalizedFallback;
    }
    return safeProdUrl;
  }

  // Server-side (SSR & `next build`): only accept valid absolute http(s) URLs
  const normalizedInternal = process.env.INTERNAL_API_URL
    ? normalizeApiUrl(process.env.INTERNAL_API_URL)
    : '';
  if (isValidHttpUrl(normalizedInternal)) {
    return normalizedInternal;
  }

  if (isValidHttpUrl(normalizedEnv)) {
    return normalizedEnv;
  }

  if (process.env.NODE_ENV !== 'production') {
    return `http://localhost:${LOCAL_BACKEND_PORT}/api`;
  }

  if (isValidHttpUrl(normalizedFallback)) {
    return normalizedFallback;
  }

  return PRODUCTION_API_URL;
}
