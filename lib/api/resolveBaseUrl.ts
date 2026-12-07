import { API_BASE_URL } from './config';
import { resolveEnvironmentApiUrl } from './urlHelpers';

/**
 * Resolves the active API base URL while only depending on `API_BASE_URL`
 * from `./config`, keeping builds safe even if `config.ts` is overridden on deploy.
 */
export function resolveApiBaseUrl(): string {
  return resolveEnvironmentApiUrl(API_BASE_URL);
}
