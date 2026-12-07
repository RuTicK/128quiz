const STORAGE_KEY = 'pdpa_128_assessment_state_v1';

export function generateSubmissionId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `PDPA-${y}${m}${d}-${rand}`;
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
