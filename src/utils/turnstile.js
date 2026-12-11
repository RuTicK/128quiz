/**
 * Cloudflare Turnstile client helper (explicit / interaction-only mode).
 * - Normally invisible to real users; displays interactive challenge only when Cloudflare requires it.
 * - No-op returning null if TURNSTILE_SITE_KEY is not configured.
 */

const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptLoadPromise = null;

export function getTurnstileSiteKey() {
  const runtimeKey =
    typeof window !== 'undefined' ? window.__APP_CONFIG__?.TURNSTILE_SITE_KEY?.trim() : '';
  const buildKey = import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim() || '';
  return runtimeKey || buildKey;
}

export function isTurnstileConfigured() {
  return Boolean(getTurnstileSiteKey());
}

function loadTurnstileScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.turnstile && typeof window.turnstile.render === 'function') {
    return Promise.resolve(window.turnstile);
  }
  if (scriptLoadPromise) return scriptLoadPromise;

  scriptLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src^="${TURNSTILE_SCRIPT_URL.split('?')[0]}"]`);
    if (existing) {
      const checkReady = () => {
        if (window.turnstile && typeof window.turnstile.render === 'function') {
          resolve(window.turnstile);
        } else {
          setTimeout(checkReady, 50);
        }
      };
      checkReady();
      return;
    }

    const script = document.createElement('script');
    script.src = TURNSTILE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (window.turnstile && typeof window.turnstile.render === 'function') {
        resolve(window.turnstile);
      } else {
        scriptLoadPromise = null;
        reject(new Error('Turnstile API failed to initialize'));
      }
    };
    script.onerror = () => {
      scriptLoadPromise = null;
      reject(new Error('Failed to load Cloudflare Turnstile'));
    };
    document.head.appendChild(script);
  });

  return scriptLoadPromise;
}

export async function getTurnstileToken(timeoutMs = 30000) {
  const siteKey = getTurnstileSiteKey();
  if (!siteKey) return null;

  const turnstile = await loadTurnstileScript();

  return new Promise((resolve, reject) => {
    const container = document.createElement('div');
    container.setAttribute('data-turnstile-host', 'true');
    container.style.position = 'fixed';
    container.style.bottom = '16px';
    container.style.right = '16px';
    container.style.zIndex = '9999';
    document.body.appendChild(container);

    let widgetId = null;
    let settled = false;

    const cleanup = () => {
      if (widgetId !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // ignore cleanup errors
        }
      }
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('turnstile_timeout'));
    }, timeoutMs);

    try {
      widgetId = turnstile.render(container, {
        sitekey: siteKey,
        appearance: 'interaction-only',
        action: 'submit_assessment',
        callback: (token) => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          cleanup();
          resolve(token);
        },
        'error-callback': () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          cleanup();
          reject(new Error('turnstile_error'));
        },
        'expired-callback': () => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timer);
          cleanup();
          reject(new Error('turnstile_expired'));
        },
      });
    } catch (err) {
      if (!settled) {
        settled = true;
        window.clearTimeout(timer);
        cleanup();
        reject(err);
      }
    }
  });
}
