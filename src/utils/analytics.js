import { clearNonEssentialCookies } from './consent.js';

/**
 * PDPA-Strict Opt-In Analytics & Marketing Tracker Loader.
 * - Zero third-party scripts (GA4, GTM, Meta Pixel) are loaded until explicit user consent.
 * - Validates every tracking ID strictly before injecting any script tag.
 * - Supports immediate consent revocation (disabling gtag/fbq and clearing cookies).
 */

const GA4_ID_REGEX = /^G-[A-Z0-9]{6,20}$/i;
const GTM_ID_REGEX = /^GTM-[A-Z0-9]{4,16}$/i;
const META_PIXEL_ID_REGEX = /^\d{5,20}$/;

const loadedScripts = {
  ga4: false,
  gtm: new Set(),
  gtmInitialized: false,
  metaPixel: false,
};

let currentConsent = null;

export function isValidGa4Id(id) {
  return typeof id === 'string' && GA4_ID_REGEX.test(id.trim());
}

export function isValidGtmId(id) {
  return typeof id === 'string' && GTM_ID_REGEX.test(id.trim());
}

export function isValidMetaPixelId(id) {
  return typeof id === 'string' && META_PIXEL_ID_REGEX.test(id.trim());
}

export function parseGtmIds(...inputs) {
  const result = [];
  const seen = new Set();

  for (const input of inputs) {
    if (!input) continue;
    const parts = Array.isArray(input) ? input : String(input).split(',');
    for (const part of parts) {
      if (typeof part !== 'string') continue;
      const trimmed = part.trim();
      if (isValidGtmId(trimmed) && !seen.has(trimmed)) {
        seen.add(trimmed);
        result.push(trimmed);
      }
    }
  }

  return result;
}

export function getAnalyticsConfig() {
  const runtime =
    typeof window !== 'undefined' && window.__APP_CONFIG__?.ANALYTICS
      ? window.__APP_CONFIG__.ANALYTICS
      : {};
  const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

  const rawGa4 = runtime.GA4_MEASUREMENT_ID || env.VITE_GA4_MEASUREMENT_ID || '';
  const rawMeta = runtime.META_PIXEL_ID || env.VITE_META_PIXEL_ID || '';

  const gtmIds = parseGtmIds(
    runtime.GTM_IDS,
    runtime.GTM_ID,
    env.VITE_GTM_ID,
    isValidGtmId(rawGa4) ? rawGa4 : ''
  );

  return {
    ga4Id: isValidGa4Id(rawGa4) ? rawGa4.trim() : '',
    gtmIds,
    metaPixelId: isValidMetaPixelId(rawMeta) ? rawMeta.trim() : '',
  };
}

function injectScriptOnce(id, src) {
  if (typeof document === 'undefined') return;
  if (document.getElementById(id)) return;
  const script = document.createElement('script');
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function ensureGtagStub() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
}

function buildGoogleConsentPayload(consent) {
  const analyticsState = consent?.analytics ? 'granted' : 'denied';
  const marketingState = consent?.marketing ? 'granted' : 'denied';
  return {
    analytics_storage: analyticsState,
    ad_storage: marketingState,
    ad_user_data: marketingState,
    ad_personalization: marketingState,
  };
}

function loadGa4(ga4Id, consent) {
  if (!ga4Id || typeof window === 'undefined') return;
  window[`ga-disable-${ga4Id}`] = false;
  ensureGtagStub();

  if (!loadedScripts.ga4) {
    window.gtag('consent', 'default', buildGoogleConsentPayload(consent));
    window.gtag('js', new Date());
    window.gtag('config', ga4Id, {
      anonymize_ip: true,
      send_page_view: true,
    });
    injectScriptOnce(
      'pdpa-ga4-script',
      `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`
    );
    loadedScripts.ga4 = true;
  } else {
    window.gtag('consent', 'update', buildGoogleConsentPayload(consent));
  }
}

function loadGtmContainers(gtmIds, consent) {
  if (!Array.isArray(gtmIds) || gtmIds.length === 0 || typeof window === 'undefined') return;
  ensureGtagStub();

  const consentPayload = buildGoogleConsentPayload(consent);
  const alreadyBootstrapped =
    loadedScripts.gtmInitialized ||
    (typeof document !== 'undefined' &&
      gtmIds.some((id) => Boolean(document.getElementById(`pdpa-gtm-script-${id}`))));

  if (!alreadyBootstrapped) {
    window.gtag('consent', 'default', consentPayload);
    window.gtag('js', new Date());
    window.dataLayer.push({
      'gtm.start': Date.now(),
      event: 'gtm.js',
    });
    loadedScripts.gtmInitialized = true;
  } else {
    window.gtag('consent', 'update', consentPayload);
    loadedScripts.gtmInitialized = true;
  }

  for (const gtmId of gtmIds) {
    const scriptId = `pdpa-gtm-script-${gtmId}`;
    if (!loadedScripts.gtm.has(gtmId)) {
      injectScriptOnce(
        scriptId,
        `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`
      );
      loadedScripts.gtm.add(gtmId);
    }
  }

  window.dataLayer.push({
    event: 'cookie_consent_update',
    analytics_consent: Boolean(consent?.analytics),
    marketing_consent: Boolean(consent?.marketing),
  });
}

function loadMetaPixel(pixelId) {
  if (!pixelId || typeof window === 'undefined') return;

  if (!loadedScripts.metaPixel) {
    if (typeof window.fbq !== 'function') {
      const fbq = function fbq() {
        if (fbq.callMethod) {
          fbq.callMethod.apply(fbq, arguments);
        } else {
          fbq.queue.push(arguments);
        }
      };
      fbq.push = fbq;
      fbq.loaded = true;
      fbq.version = '2.0';
      fbq.queue = [];
      window.fbq = fbq;
      if (!window._fbq) window._fbq = fbq;
    }

    window.fbq('consent', 'grant');
    window.fbq('init', pixelId);
    window.fbq('track', 'PageView');
    injectScriptOnce('pdpa-meta-pixel-script', 'https://connect.facebook.net/en_US/fbevents.js');
    loadedScripts.metaPixel = true;
  } else if (typeof window.fbq === 'function') {
    window.fbq('consent', 'grant');
  }
}

export function applyConsentToTrackers(consent) {
  currentConsent = consent;
  if (typeof window === 'undefined') return;

  const { ga4Id, gtmIds, metaPixelId } = getAnalyticsConfig();

  // Analytics (GA4 & GTM) — Opt-In strictly
  if (consent?.analytics) {
    if (ga4Id) loadGa4(ga4Id, consent);
    if (gtmIds.length > 0) loadGtmContainers(gtmIds, consent);
  } else {
    if (ga4Id) {
      window[`ga-disable-${ga4Id}`] = true;
    }
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', buildGoogleConsentPayload(consent));
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: 'cookie_consent_update',
        analytics_consent: false,
        marketing_consent: Boolean(consent?.marketing),
      });
    }
    clearNonEssentialCookies({ clearAnalytics: true });
  }

  // Marketing (Meta Pixel) — Opt-In strictly
  if (consent?.marketing) {
    if (metaPixelId) loadMetaPixel(metaPixelId);
  } else {
    if (typeof window.fbq === 'function') {
      try {
        window.fbq('consent', 'revoke');
      } catch {
        // Ignore fbq revoke error
      }
    }
    clearNonEssentialCookies({ clearMarketing: true });
  }
}

/**
 * Fires safe non-PII product events ONLY when user has explicitly consented.
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined' || !currentConsent) return;

  if (currentConsent.analytics) {
    if (typeof window.gtag === 'function') {
      try {
        window.gtag('event', eventName, params);
      } catch {
        // Ignore analytics error
      }
    } else if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({ event: eventName, ...params });
    }
  }

  if (currentConsent.marketing && typeof window.fbq === 'function') {
    try {
      if (eventName === 'assessment_complete') {
        window.fbq('track', 'CompleteRegistration', { content_name: 'PDPA_128_Assessment' });
      } else {
        window.fbq('trackCustom', eventName, params);
      }
    } catch {
      // Ignore pixel error
    }
  }
}
