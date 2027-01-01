import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  getSafeContentId,
  resetAnalyticsTrackerForTests,
  sanitizeEventParams,
  toDurationBucket,
  toMilestoneBucket,
  toTargetRangeBucket,
  trackEvent,
  trackPageView,
} from '../src/lib/analytics.js';

describe('GA4 Consent & PII Protection', () => {
  const pushed = [];

  beforeEach(() => {
    pushed.length = 0;
    resetAnalyticsTrackerForTests();
    globalThis.window = {
      location: { origin: 'https://moneysaving4u.com' },
      gtag: (...args) => pushed.push(args),
    };
  });

  it('never fires page_view or events without accepted consent and Measurement ID', () => {
    assert.equal(trackPageView('/', 'Home', { gaId: 'G-TEST1234', consent: null }), false);
    assert.equal(trackPageView('/', 'Home', { gaId: 'G-TEST1234', consent: 'rejected' }), false);
    assert.equal(trackEvent('sign_up', { method: 'google' }, { gaId: '', consent: 'accepted' }), false);
    assert.equal(pushed.length, 0);
  });

  it('fires exactly one page_view per route change and dedupes repeats', () => {
    assert.equal(
      trackPageView('/savings-challenges/', 'Challenges', { gaId: 'G-TEST1234', consent: 'accepted' }),
      true
    );
    assert.equal(
      trackPageView('/savings-challenges/', 'Challenges', { gaId: 'G-TEST1234', consent: 'accepted' }),
      false
    );
    assert.equal(
      trackPageView('/privacy-policy/', 'Privacy Policy', { gaId: 'G-TEST1234', consent: 'accepted' }),
      true
    );
    assert.equal(pushed.length, 2);
    assert.equal(pushed[0][0], 'event');
    assert.equal(pushed[0][1], 'page_view');
    assert.equal(pushed[0][2].page_path, '/savings-challenges/');
    assert.equal(pushed[1][2].page_path, '/privacy-policy/');
  });

  it('strips all PII, amounts, IDs, and custom titles from event payloads', () => {
    const clean = sanitizeEventParams({
      method: 'google',
      name: 'Rahul',
      email: 'rahul@gmail.com',
      mobile: '9876543210',
      amount: 50000,
      userId: '65f123',
      planId: 'plan_123',
      cause: 'My Secret Goal',
      goal_type: 'solo_custom',
      target_range: toTargetRangeBucket(50000),
    });
    assert.deepEqual(clean, {
      method: 'google',
      goal_type: 'solo_custom',
      target_range: '50k_to_2l',
    });
    assert.equal(trackEvent('contact_submit', { form_name: 'x' }, { gaId: 'G-TEST1234', consent: 'accepted' }), false);
  });

  it('masks custom plan keys and computes coarse buckets', () => {
    assert.equal(getSafeContentId({ isCustom: true, mode: 'solo', planKey: 'custom_12345' }), 'solo_custom');
    assert.equal(getSafeContentId({ isCustom: true, mode: 'couple', planKey: 'couple_custom_9' }), 'couple_custom');
    assert.equal(getSafeContentId({ isCustom: false, planKey: 'weekly_52' }), 'weekly_52');
    assert.equal(toDurationBucket(30), 'up_to_30_days');
    assert.equal(toDurationBucket(365), '181_to_365_days');
    assert.equal(toMilestoneBucket(10), '1_to_24_pct');
    assert.equal(toMilestoneBucket(100), '100_pct');
  });
});
