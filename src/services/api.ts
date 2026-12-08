import { ApiEnvelope } from '../types';

const TOKEN_STORAGE_KEY = 'vp_session_token';
const GAS_URL_OVERRIDE_KEY = 'vp_gas_api_url';
const TRACKING_STORAGE_KEY = 'vp_tracking_attribution';

export class ApiClientError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = 'ApiClientError';
  }
}

export function getApiUrl(): string {
  const envUrl = (import.meta.env.VITE_GAS_API_URL || '').trim();
  if (envUrl) return envUrl;
  try {
    return (localStorage.getItem(GAS_URL_OVERRIDE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setApiUrlOverride(url: string): void {
  const trimmed = url.trim();
  if (!trimmed) {
    localStorage.removeItem(GAS_URL_OVERRIDE_KEY);
    return;
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/i.test(trimmed) && !/^https:\/\/.+/i.test(trimmed)) {
    throw new Error('Please enter a valid https:// Google Apps Script Web App /exec URL.');
  }
  localStorage.setItem(GAS_URL_OVERRIDE_KEY, trimmed);
}

export function getStoredToken(): string {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredToken(token: string): void {
  try {
    if (token) localStorage.setItem(TOKEN_STORAGE_KEY, token);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage quota errors
  }
}

export function clearStoredToken(): void {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export interface TrackingParams {
  referralCode: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

/**
 * Captures ?ref= and ?utm_* parameters from both window.location.search and HashRouter hash query strings.
 */
export function captureTrackingParamsFromUrl(): TrackingParams {
  const existing = getStoredTrackingParams();
  const sources: URLSearchParams[] = [];

  if (window.location.search) {
    sources.push(new URLSearchParams(window.location.search));
  }
  const hashIdx = window.location.hash.indexOf('?');
  if (hashIdx !== -1) {
    sources.push(new URLSearchParams(window.location.hash.slice(hashIdx + 1)));
  }

  let updated = false;
  const next: TrackingParams = { ...existing };

  for (const params of sources) {
    const ref = params.get('ref');
    const utmSource = params.get('utm_source');
    const utmMedium = params.get('utm_medium');
    const utmCampaign = params.get('utm_campaign');

    if (ref) {
      next.referralCode = ref.trim().toUpperCase();
      updated = true;
    }
    if (utmSource) {
      next.utmSource = utmSource.trim();
      updated = true;
    }
    if (utmMedium) {
      next.utmMedium = utmMedium.trim();
      updated = true;
    }
    if (utmCampaign) {
      next.utmCampaign = utmCampaign.trim();
      updated = true;
    }
  }

  if (updated) {
    try {
      localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  }
  return next;
}

export function getStoredTrackingParams(): TrackingParams {
  const empty: TrackingParams = {
    referralCode: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
  };
  try {
    const raw = localStorage.getItem(TRACKING_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      referralCode: String(parsed.referralCode || ''),
      utmSource: String(parsed.utmSource || ''),
      utmMedium: String(parsed.utmMedium || ''),
      utmCampaign: String(parsed.utmCampaign || ''),
    };
  } catch {
    return empty;
  }
}

let onUnauthorizedHandler: (() => void) | null = null;
export function registerUnauthorizedHandler(cb: () => void): void {
  onUnauthorizedHandler = cb;
}

/**
 * Sends a CORS-safe POST request (Content-Type: text/plain) to the Google Apps Script Web App.
 */
export async function apiCall<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
  explicitToken?: string
): Promise<T> {
  const url = getApiUrl();
  if (!url) {
    throw new ApiClientError(
      'API_NOT_CONFIGURED',
      'Google Apps Script Web App URL is not configured. Please connect your backend URL.'
    );
  }

  const token = explicitToken !== undefined ? explicitToken : getStoredToken();

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      redirect: 'follow',
      body: JSON.stringify({
        action,
        token,
        payload,
      }),
    });
  } catch {
    throw new ApiClientError(
      'NETWORK_ERROR',
      'Unable to reach the Google Apps Script backend. Verify your internet connection and deployed Web App URL.'
    );
  }

  let json: ApiEnvelope<T>;
  try {
    json = (await response.json()) as ApiEnvelope<T>;
  } catch {
    throw new ApiClientError(
      'INVALID_RESPONSE',
      'Backend returned an unexpected non-JSON response. Ensure the Web App is deployed with access set to "Anyone".'
    );
  }

  if (!json.ok || json.data === null) {
    const code = json.error?.code || 'SERVER_ERROR';
    const message = json.error?.message || 'An unexpected error occurred.';
    if (code === 'UNAUTHORIZED' && token) {
      clearStoredToken();
      if (onUnauthorizedHandler) onUnauthorizedHandler();
    }
    throw new ApiClientError(code, message);
  }

  return json.data;
}

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  return /^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(url.trim());
}

export function formatCurrency(amount: number, currency = 'INR'): string {
  const num = Number(amount) || 0;
  const curr = (currency || 'INR').toUpperCase();
  try {
    return new Intl.NumberFormat(curr === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: curr,
      maximumFractionDigits: 0,
    }).format(num);
  } catch {
    return `${curr} ${num.toLocaleString()}`;
  }
}
