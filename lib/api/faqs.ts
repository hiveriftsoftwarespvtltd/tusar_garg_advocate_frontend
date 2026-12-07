import { fetchApi } from './client';

export type FaqPlacement =
  | 'BOTH'
  | 'HOME'
  | 'ABOUT'
  | 'LAWS'
  | 'LAW_CATEGORY'
  | 'COURTS'
  | 'COURT_PROFILE'
  | 'JUDGMENTS'
  | 'BARE_ACTS'
  | 'LEGAL_DRAFTS'
  | 'JUDICIARY'
  | 'COLLEGES'
  | 'JOBS'
  | 'RESOURCES'
  | 'ALL_PAGES';

export const PRACTICE_AREA_FAQ_OPTIONS: Array<{ value: string; label: string; route: string }> = [
  { value: 'ALL', label: 'All 12 Practice Area Routes', route: '/laws/*' },
  { value: 'constitutional-law', label: 'Constitutional Law', route: '/laws/constitutional-law' },
  { value: 'criminal-law', label: 'Criminal Law', route: '/laws/criminal-law' },
  { value: 'civil-law', label: 'Civil Litigation', route: '/laws/civil-law' },
  { value: 'corporate-law', label: 'Corporate Law', route: '/laws/corporate-law' },
  { value: 'tax-law', label: 'Tax Law', route: '/laws/taxation-law' },
  { value: 'property-law', label: 'Property Law', route: '/laws/property-law' },
  { value: 'family-law', label: 'Family Law', route: '/laws/family-law' },
  { value: 'labour-law', label: 'Labour & Service Law', route: '/laws/labour-law' },
  { value: 'arbitration-law', label: 'Arbitration Law', route: '/laws/arbitration-law' },
  { value: 'insolvency-bankruptcy', label: 'Insolvency & Bankruptcy', route: '/laws/insolvency-and-bankruptcy' },
  { value: 'consumer-law', label: 'Consumer Law', route: '/laws/consumer-law' },
  { value: 'environment-law', label: 'Environmental Law', route: '/laws/environmental-law' },
];

const PRACTICE_SLUG_ALIASES: Record<string, string> = {
  'taxation-law': 'tax-law',
  'environmental-law': 'environment-law',
  'insolvency-and-bankruptcy': 'insolvency-bankruptcy',
  'labour-and-service-law': 'labour-law',
  'civil-litigation': 'civil-law',
};

export function normalizePracticeFaqSlug(raw?: string): string {
  const cleaned = (raw || '').trim().toLowerCase();
  if (!cleaned) return '';
  if (cleaned === 'all') return 'ALL';
  if (PRACTICE_SLUG_ALIASES[cleaned]) return PRACTICE_SLUG_ALIASES[cleaned];
  const withoutAnd = cleaned.replace(/-and-/g, '-');
  return PRACTICE_SLUG_ALIASES[withoutAnd] || withoutAnd;
}

export function normalizeStateFaqSlug(raw?: string): string {
  const cleaned = (raw || '').trim().toLowerCase();
  if (!cleaned || cleaned === 'all') return 'ALL';
  return cleaned.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || 'ALL';
}

export function getPracticeAreaLabel(slug?: string): string {
  const norm = normalizePracticeFaqSlug(slug);
  if (!norm || norm === 'ALL') return 'All Practice Area Routes';
  const found = PRACTICE_AREA_FAQ_OPTIONS.find((opt) => opt.value === norm);
  return found ? found.label : norm;
}

export interface FaqItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
  placement: FaqPlacement;
  targetSlug?: string;
  displayOrder: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface FaqPayload {
  question: string;
  answer: string;
  category: string;
  placement: FaqPlacement;
  targetSlug?: string;
  displayOrder: number;
  isActive: boolean;
}

export async function getPublicFaqs(
  placement?:
    | 'HOME'
    | 'ABOUT'
    | 'LAWS'
    | 'LAW_CATEGORY'
    | 'COURTS'
    | 'COURT_PROFILE'
    | 'JUDGMENTS'
    | 'BARE_ACTS'
    | 'LEGAL_DRAFTS'
    | 'JUDICIARY'
    | 'COLLEGES'
    | 'JOBS'
    | 'RESOURCES',
  slug?: string,
): Promise<FaqItem[]> {
  try {
    const params = new URLSearchParams();
    if (placement) params.set('placement', placement);
    if (slug) {
      const normalizedSlug =
        placement === 'COURT_PROFILE'
          ? normalizeStateFaqSlug(slug)
          : normalizePracticeFaqSlug(slug);
      params.set('slug', normalizedSlug);
    }
    const qs = params.toString();
    const res = await fetchApi(`/faqs${qs ? `?${qs}` : ''}`);
    return Array.isArray(res) ? res : [];
  } catch (error) {
    console.error('Failed to load FAQs:', error);
    return [];
  }
}

export async function getAllFaqsAdmin(): Promise<FaqItem[]> {
  try {
    const res = await fetchApi('/faqs/admin/all');
    return Array.isArray(res) ? res : [];
  } catch (error) {
    console.error('Failed to load admin FAQs:', error);
    return [];
  }
}

export async function createFaq(data: FaqPayload): Promise<FaqItem> {
  return fetchApi('/faqs', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateFaq(id: string, data: Partial<FaqPayload>): Promise<FaqItem> {
  return fetchApi(`/faqs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function toggleFaqStatus(id: string): Promise<FaqItem> {
  return fetchApi(`/faqs/${id}/status`, {
    method: 'PATCH',
  });
}

export async function deleteFaq(id: string): Promise<{ success: boolean }> {
  return fetchApi(`/faqs/${id}`, {
    method: 'DELETE',
  });
}
