// Single source of truth for API Base URL across the entire project
import { resolveEnvironmentApiUrl } from './urlHelpers';

export function getApiBaseUrl(): string {
  return resolveEnvironmentApiUrl();
}

export const API_BASE_URL = getApiBaseUrl();
