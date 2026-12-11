const STORAGE_KEY = 'pdpa_128_assessment_state_v1';
const ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 chars (unbiased with & 31)

function generateCryptoSuffix(length = 10) {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(length);
    window.crypto.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < length; i += 1) {
      out += ID_ALPHABET[bytes[i] & 31];
    }
    return out;
  }
  let fallback = '';
  for (let i = 0; i < length; i += 1) {
    fallback += ID_ALPHABET[Math.floor(Math.random() * ID_ALPHABET.length)];
  }
  return fallback;
}

export function generateSubmissionId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `PDPA-${y}${m}${d}-${generateCryptoSuffix(10)}`;
}

export function loadSavedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (parsed.answers && (typeof parsed.answers !== 'object' || Array.isArray(parsed.answers))) {
      parsed.answers = {};
    }
    if (
      parsed.demographics &&
      (typeof parsed.demographics !== 'object' || Array.isArray(parsed.demographics))
    ) {
      parsed.demographics = null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveState(state) {
  try {
    const payload = {
      ...state,
      lastSavedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload.lastSavedAt;
  } catch {
    return null;
  }
}

export function clearSavedState() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

export function formatThaiDateTime(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}
