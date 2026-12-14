const CONSENT_STORAGE_KEY = 'pdpa128_cookie_consent_v1';
export const CONSENT_VERSION = 1;

const NON_ESSENTIAL_COOKIE_PREFIXES = ['_ga', '_gid', '_gat', '_gcl_', '_fbp', '_fbc'];

export function loadConsent() {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || parsed.version !== CONSENT_VERSION) {
      return null;
    }
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null,
    };
  } catch {
    return null;
  }
}

export function saveConsent({ analytics = false, marketing = false }) {
  const record = {
    version: CONSENT_VERSION,
    necessary: true,
    analytics: Boolean(analytics),
    marketing: Boolean(marketing),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  return record;
}

function expireCookie(name, hostname) {
  const base = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; SameSite=Lax`;
  document.cookie = base;
  if (hostname && hostname.includes('.')) {
    document.cookie = `${base}; domain=${hostname}`;
    document.cookie = `${base}; domain=.${hostname}`;
    const parts = hostname.split('.');
    if (parts.length >= 2) {
      const rootDomain = parts.slice(-2).join('.');
      document.cookie = `${base}; domain=.${rootDomain}`;
    }
  }
}

export function clearNonEssentialCookies({ clearAnalytics = false, clearMarketing = false } = {}) {
  if (typeof document === 'undefined' || !document.cookie) return;
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const prefixes = [];
  if (clearAnalytics) prefixes.push('_ga', '_gid', '_gat', '_gcl_');
  if (clearMarketing) prefixes.push('_fbp', '_fbc');
  if (prefixes.length === 0) return;

  const cookieNames = document.cookie
    .split(';')
    .map((part) => part.split('=')[0]?.trim())
    .filter(Boolean);

  for (const name of cookieNames) {
    const matches = prefixes.some(
      (prefix) => name === prefix || name.startsWith(prefix) || NON_ESSENTIAL_COOKIE_PREFIXES.includes(name)
    );
    if (matches) {
      const isAnalytics = name === '_ga' || name.startsWith('_ga_') || name === '_gid' || name.startsWith('_gat') || name.startsWith('_gcl_');
      const isMarketing = name === '_fbp' || name === '_fbc';
      if ((clearAnalytics && isAnalytics) || (clearMarketing && isMarketing)) {
        expireCookie(name, hostname);
      }
    }
  }
}
