// Single source of truth for API Base URL across the entire project

const PRODUCTION_API_URL = 'https://api.advocateonrecordtushargarg.com/api';
const LOCAL_BACKEND_PORT = process.env.NEXT_PUBLIC_LOCAL_API_PORT || '3001';

function normalizeApiUrl(url: string): string {
  return url
    .trim()
    .replace(
      /^http:\/\/api\.advocateonrecordtushargarg\.com/i,
      'https://api.advocateonrecordtushargarg.com'
    )
    .replace(/\/+$/, '');
}

function isLocalHostname(hostname: string): boolean {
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
 * Resolves the backend API base URL automatically without requiring manual edits before deploy:
 * - Honors NEXT_PUBLIC_API_URL (or INTERNAL_API_URL on the server) when explicitly set.
 * - In the browser: uses local backend (port 3001) on localhost/LAN hosts, production API on live domains.
 * - On the server (SSR): uses local backend in development and production API in production builds.
 */
export function getApiBaseUrl(): string {
  const envApiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (envApiUrl && envApiUrl.trim().length > 0) {
    return normalizeApiUrl(envApiUrl);
  }

  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    if (isLocalHostname(hostname)) {
      const targetHost = hostname === '::1' || hostname === '[::1]' ? 'localhost' : hostname;
      return `http://${targetHost}:${LOCAL_BACKEND_PORT}/api`;
    }
    return PRODUCTION_API_URL;
  }

  const internalApiUrl = process.env.INTERNAL_API_URL;
  if (internalApiUrl && internalApiUrl.trim().length > 0) {
    return normalizeApiUrl(internalApiUrl);
  }

  if (process.env.NODE_ENV !== 'production') {
    return `http://localhost:${LOCAL_BACKEND_PORT}/api`;
  }

  return PRODUCTION_API_URL;
}

export const API_BASE_URL = getApiBaseUrl();



