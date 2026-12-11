import { PRIVACY_NOTICE_URL as DEFAULT_PRIVACY_NOTICE_URL } from '../data/demographics.js';

/**
 * Validates that a Privacy Notice URL is either HTTPS or a safe same-origin relative path.
 * Rejects http:, javascript:, data:, protocol-relative //, and whitespace/control characters.
 */
export function isSafePrivacyUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || /\s/.test(trimmed)) return false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const code = trimmed.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return false;
  }

  if (/^https:\/\/[^\s]+$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }

  // Safe same-origin relative path (e.g. /privacy.html), never protocol-relative (//evil.com)
  return /^\/(?!\/)[^\s]*$/.test(trimmed);
}

export function getPrivacyNoticeUrl() {
  const runtimeRaw =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.PRIVACY_NOTICE_URL : undefined;
  const envRaw =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_PRIVACY_NOTICE_URL
      : undefined;

  const candidate =
    typeof runtimeRaw === 'string' && runtimeRaw.trim() !== ''
      ? runtimeRaw.trim()
      : typeof envRaw === 'string' && envRaw.trim() !== ''
      ? envRaw.trim()
      : DEFAULT_PRIVACY_NOTICE_URL;

  return isSafePrivacyUrl(candidate) ? candidate : '';
}
