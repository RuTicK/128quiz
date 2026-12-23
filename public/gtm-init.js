// Google Consent Mode v2 default-denied bootstrap (external script for strict CSP — no unsafe-inline)
(function () {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  // Default: strictly denied (no tracking cookies until explicit user opt-in)
  var analyticsState = 'denied';
  var marketingState = 'denied';

  try {
    var raw = window.localStorage && window.localStorage.getItem('pdpa128_cookie_consent_v1');
    if (raw) {
      var saved = JSON.parse(raw);
      if (saved && saved.version === 1) {
        if (saved.analytics === true) analyticsState = 'granted';
        if (saved.marketing === true) marketingState = 'granted';
      }
    }
  } catch {
    // Keep denied on storage error
  }

  window.gtag('consent', 'default', {
    analytics_storage: analyticsState,
    ad_storage: marketingState,
    ad_user_data: marketingState,
    ad_personalization: marketingState,
    wait_for_update: 500,
  });
  window.gtag('js', new Date());
  window.dataLayer.push({
    'gtm.start': Date.now(),
    event: 'gtm.js',
  });
})();
