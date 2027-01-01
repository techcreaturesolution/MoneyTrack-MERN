export const CONSENT_STORAGE_KEY = 'ms4u_analytics_consent';

const ALLOWED_EVENTS = new Set([
  'page_view',
  'sign_up',
  'login',
  'challenge_view',
  'challenge_start',
  'goal_create',
  'progress_update',
  'challenge_complete',
]);

const ALLOWED_PARAM_KEYS = new Set([
  'page_path',
  'page_location',
  'page_title',
  'method',
  'account_type',
  'challenge_type',
  'content_id',
  'duration_bucket',
  'goal_type',
  'target_range',
  'milestone_bucket',
]);

let configuredGaId = '';
let lastTrackedPath = '';

export function getMeasurementId(overrideId) {
  if (overrideId !== undefined) return String(overrideId || '').trim();
  return String(import.meta?.env?.VITE_GA_ID || '').trim();
}

export function getStoredConsent() {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return val === 'accepted' || val === 'rejected' ? val : null;
  } catch {
    return null;
  }
}

export function saveConsentChoice(choice) {
  if (typeof window === 'undefined') return;
  if (choice !== 'accepted' && choice !== 'rejected') return;
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // ignore storage errors
  }
}

export function toDurationBucket(days) {
  const d = Number(days) || 0;
  if (d <= 30) return 'up_to_30_days';
  if (d <= 90) return '31_to_90_days';
  if (d <= 180) return '91_to_180_days';
  if (d <= 365) return '181_to_365_days';
  return 'over_365_days';
}

export function toTargetRangeBucket(amount) {
  const n = Number(amount) || 0;
  if (n < 10000) return 'under_10k';
  if (n < 50000) return '10k_to_50k';
  if (n < 200000) return '50k_to_2l';
  if (n < 1000000) return '2l_to_10l';
  return '10l_plus';
}

export function toMilestoneBucket(percent) {
  const p = Number(percent) || 0;
  if (p >= 100) return '100_pct';
  if (p >= 75) return '75_to_99_pct';
  if (p >= 50) return '50_to_74_pct';
  if (p >= 25) return '25_to_49_pct';
  return '1_to_24_pct';
}

export function sanitizeEventParams(params = {}) {
  const clean = {};
  for (const [key, value] of Object.entries(params || {})) {
    if (!ALLOWED_PARAM_KEYS.has(key)) continue;
    if (value === undefined || value === null || value === '') continue;
    clean[key] = typeof value === 'string' ? value.slice(0, 120) : value;
  }
  return clean;
}

export function getSafeContentId(plan) {
  if (!plan) return 'unknown';
  if (plan.isCustom || plan.planType === 'custom') {
    return plan.mode === 'couple' ? 'couple_custom' : 'solo_custom';
  }
  return String(plan.planKey || plan.planType || 'unknown');
}

export function enableGoogleAnalytics(gaId = getMeasurementId()) {
  if (typeof window === 'undefined' || !gaId) return false;
  window[`ga-disable-${gaId}`] = false;

  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }

  const scriptId = 'ms4u-gtag-script';
  if (!document.getElementById(scriptId)) {
    const script = document.createElement('script');
    script.id = scriptId;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
  }

  if (configuredGaId !== gaId) {
    window.gtag('js', new Date());
    window.gtag('consent', 'default', { analytics_storage: 'granted' });
    window.gtag('config', gaId, {
      send_page_view: false,
      anonymize_ip: true,
    });
    configuredGaId = gaId;
  } else {
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
  }

  return true;
}

export function disableGoogleAnalytics(gaId = getMeasurementId()) {
  if (typeof window === 'undefined') return;
  if (gaId) {
    window[`ga-disable-${gaId}`] = true;
  }
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', { analytics_storage: 'denied' });
  }
  lastTrackedPath = '';
}

export function trackEvent(eventName, params = {}, options = {}) {
  const gaId = options.gaId ?? getMeasurementId();
  const consent = options.consent ?? getStoredConsent();
  if (!gaId || consent !== 'accepted') return false;
  if (!ALLOWED_EVENTS.has(eventName)) return false;

  if (typeof window === 'undefined' || typeof window.gtag !== 'function') {
    return false;
  }

  const cleanParams = sanitizeEventParams(params);
  window.gtag('event', eventName, cleanParams);
  return true;
}

export function trackPageView(pathname, title, options = {}) {
  const gaId = options.gaId ?? getMeasurementId();
  const consent = options.consent ?? getStoredConsent();
  if (!gaId || consent !== 'accepted') return false;

  const cleanPath = pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  if (lastTrackedPath === cleanPath && !options.force) {
    return false;
  }

  const origin =
    options.origin || (typeof window !== 'undefined' ? window.location.origin : 'https://moneysaving4u.com');
  const sent = trackEvent(
    'page_view',
    {
      page_path: cleanPath,
      page_location: `${origin}${cleanPath}`,
      page_title: title || '',
    },
    { gaId, consent }
  );
  if (sent) {
    lastTrackedPath = cleanPath;
  }
  return sent;
}

export function resetAnalyticsTrackerForTests() {
  configuredGaId = '';
  lastTrackedPath = '';
}
