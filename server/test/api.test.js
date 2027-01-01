import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

// Isolate tests from production .env (so dev-gmail auth & dev_preview mail log run safely on test DB)
process.env.NODE_ENV = 'test';
process.env.ENABLE_DEV_AUTH = 'true';
process.env.GOOGLE_CLIENT_ID = '';
process.env.SMTP_HOST = '';
process.env.SMTP_USER = '';
process.env.SMTP_PASS = '';

const { createApp } = await import('../src/app.js');
const { generatePlanBoxes } = await import('../src/utils/planGenerator.js');

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/moneytrack_mern_test';
let server;
let baseUrl;
let authToken;

async function req(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

before(async () => {
  await mongoose.connect(TEST_DB_URI);
  await mongoose.connection.dropDatabase();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
});

describe('Plan Generators Math Invariants', () => {
  it('generates exact sums for all 6+ saving plan types', () => {
    const d10 = generatePlanBoxes('daily_10', { days: 365 });
    assert.equal(d10.length, 365);
    assert.equal(d10.reduce((a, b) => a + b.amount, 0), 3650);

    const d20 = generatePlanBoxes('daily_20', { days: 365 });
    assert.equal(d20.reduce((a, b) => a + b.amount, 0), 7300);

    const rand = generatePlanBoxes('random_mul', {
      days: 50,
      params: { minA: 2, maxA: 9, minB: 3, maxB: 12, seed: 777 },
    });
    assert.equal(rand.length, 50);
    for (const box of rand) {
      assert.equal(box.amount, box.factorA * box.factorB);
      assert.ok(box.factorA >= 2 && box.factorA <= 9);
      assert.ok(box.factorB >= 3 && box.factorB <= 12);
    }

    const l1 = generatePlanBoxes('lakh_1', { days: 365 });
    assert.equal(l1.reduce((a, b) => a + b.amount, 0), 100000);

    const l2 = generatePlanBoxes('lakh_2', { days: 365 });
    assert.equal(l2.reduce((a, b) => a + b.amount, 0), 200000);

    const r365 = generatePlanBoxes('range_step', { days: 365, params: { startAmount: 1, step: 1 } });
    assert.equal(r365.reduce((a, b) => a + b.amount, 0), 66795);

    const w52 = generatePlanBoxes('weekly_52', { days: 52, params: { baseAmount: 100, reverse: false } });
    assert.equal(w52.reduce((a, b) => a + b.amount, 0), 137800);

    const l5 = generatePlanBoxes('lakh_5', { days: 365 });
    assert.equal(l5.reduce((a, b) => a + b.amount, 0), 500000);

    const coupleDoubleRange = generatePlanBoxes('range_step', {
      days: 365,
      params: { startAmount: 1, step: 1, bothSave: true },
    });
    assert.equal(coupleDoubleRange.reduce((a, b) => a + b.amount, 0), 133590);

    const coupleDouble10 = generatePlanBoxes('daily_10', { days: 365, params: { bothSave: true } });
    assert.equal(coupleDouble10.reduce((a, b) => a + b.amount, 0), 7300);
  });
});

describe('Gmail-Only Auth & Full Profile Completion', () => {
  it('rejects non-Gmail accounts', async () => {
    const res = await req('/api/auth/dev-gmail', {
      method: 'POST',
      body: { email: 'test@yahoo.com' },
    });
    assert.equal(res.status, 400);
  });

  it('signs in with Gmail and starts with profileCompleted=false', async () => {
    const res = await req('/api/auth/dev-gmail', {
      method: 'POST',
      body: { email: 'tester.savings@gmail.com' },
    });
    assert.equal(res.status, 200);
    assert.ok(res.data.token);
    assert.equal(res.data.user.email, 'tester.savings@gmail.com');
    assert.equal(res.data.user.profileCompleted, false);
    assert.equal(res.data.isNewUser, true);
    authToken = res.data.token;

    const repeat = await req('/api/auth/dev-gmail', {
      method: 'POST',
      body: { email: 'tester.savings@gmail.com' },
    });
    assert.equal(repeat.status, 200);
    assert.equal(repeat.data.isNewUser, false);
  });

  it('validates mobile number and completes full profile (Email, Name, Mobile)', async () => {
    const bad = await req('/api/auth/profile', {
      method: 'PUT',
      body: { name: 'Aarav Patel', mobile: '12345' },
    });
    assert.equal(bad.status, 400);

    const good = await req('/api/auth/profile', {
      method: 'PUT',
      body: { name: 'Aarav Patel', mobile: '+91 9876543210' },
    });
    assert.equal(good.status, 200);
    assert.equal(good.data.user.profileCompleted, true);
    assert.equal(good.data.user.name, 'Aarav Patel');
    assert.equal(good.data.user.mobile, '9876543210');
  });
});

describe('Saving Plans, History, Reminders & Suggestive Ads', () => {
  let plans = [];

  it('seeds all 8 built-in saving plans for the user', async () => {
    const res = await req('/api/plans');
    assert.equal(res.status, 200);
    plans = res.data.plans;
    const types = new Set(plans.map((p) => p.planType));
    for (const expected of [
      'daily_10',
      'daily_20',
      'random_mul',
      'lakh_1',
      'lakh_2',
      'range_step',
      'weekly_52',
      'no_spend',
    ]) {
      assert.ok(types.has(expected), `Missing plan type: ${expected}`);
    }
  });

  it('toggles milestones, updates history/streak, and archives on reset', async () => {
    const lakh1 = plans.find((p) => p.planType === 'lakh_1');
    const toggle1 = await req(`/api/plans/${lakh1.id}/toggle`, {
      method: 'POST',
      body: { index: 0 },
    });
    assert.equal(toggle1.status, 200);
    assert.equal(toggle1.data.action, 'checked');
    assert.equal(toggle1.data.plan.stats.completedCount, 1);

    const hist = await req('/api/history');
    assert.equal(hist.status, 200);
    assert.ok(hist.data.summary.totalSavedAllTime > 0);
    assert.equal(hist.data.summary.currentStreak, 1);

    const reset = await req(`/api/plans/${lakh1.id}/reset`, { method: 'POST' });
    assert.equal(reset.status, 200);
    assert.equal(reset.data.plan.stats.completedCount, 0);
    assert.ok(reset.data.archivedSavedAmount > 0);
  });

  it('supports parameterized 1-to-365 config and custom goals', async () => {
    const rangePlan = plans.find((p) => p.planKey === 'range_step');
    const updated = await req(`/api/plans/${rangePlan.id}/config`, {
      method: 'PATCH',
      body: { days: 100, params: { startAmount: 5, step: 5 } },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.plan.targetAmount, 25250);

    const custom = await req('/api/plans/custom', {
      method: 'POST',
      body: { cause: 'New Laptop', targetAmount: 75000, days: 90 },
    });
    assert.equal(custom.status, 201);
    assert.equal(custom.data.plan.targetAmount, 75000);
  });

  it('logs test email and checks 10 PM IST reminder status', async () => {
    const testRes = await req('/api/reminders/test', { method: 'POST' });
    assert.equal(testRes.status, 200);
    assert.equal(testRes.data.log.status, 'dev_preview');

    const logsRes = await req('/api/reminders/logs');
    assert.equal(logsRes.status, 200);
    assert.ok(logsRes.data.logs.length >= 1);
  });

  it('serves suggestive website ads', async () => {
    const adsRes = await req('/api/ads');
    assert.equal(adsRes.status, 200);
    assert.ok(adsRes.data.ads.length >= 4);
  });
});

describe('Couple Saving Plans (Priority Order, 2x Mode & Partner Attribution)', () => {
  let couplePlans = [];

  it('seeds all 8 couple plans in exact priority order (#1 1->365, #2 Daily 10, #3 Daily 20, ...)', async () => {
    const res = await req('/api/plans');
    assert.equal(res.status, 200);
    couplePlans = res.data.plans.filter((p) => p.mode === 'couple' && !p.isCustom);
    assert.equal(couplePlans.length, 8);
    assert.deepEqual(
      couplePlans.map((p) => p.planKey),
      [
        'couple_range_step',
        'couple_daily_10',
        'couple_daily_20',
        'couple_random_mul',
        'couple_lakh_1',
        'couple_lakh_2',
        'couple_weekly_52',
        'couple_lakh_5',
      ]
    );
    assert.equal(couplePlans[0].targetAmount, 66795);
    assert.equal(couplePlans[1].targetAmount, 3650);
    assert.equal(couplePlans[2].targetAmount, 7300);
  });

  it('updates couple partner names and validates optional partner Gmail', async () => {
    const bad = await req('/api/auth/couple-profile', {
      method: 'PUT',
      body: { partner1Name: 'Aarav', partner2Name: 'Meera', partnerEmail: 'meera@yahoo.com' },
    });
    assert.equal(bad.status, 400);

    const good = await req('/api/auth/couple-profile', {
      method: 'PUT',
      body: { partner1Name: 'Aarav', partner2Name: 'Meera', partnerEmail: 'meera@gmail.com' },
    });
    assert.equal(good.status, 200);
    assert.equal(good.data.user.coupleProfile.partner1Name, 'Aarav');
    assert.equal(good.data.user.coupleProfile.partner2Name, 'Meera');
    assert.equal(good.data.user.coupleProfile.partnerEmail, 'meera@gmail.com');
  });

  it('tracks partner1, partner2, and 50/50 both contributions accurately', async () => {
    const coupleRange = couplePlans[0]; // Priority #1: 1->365 (index 9 = ₹10, index 19 = ₹20, index 29 = ₹30)
    await req(`/api/plans/${coupleRange.id}/toggle`, {
      method: 'POST',
      body: { index: 9, savedBy: 'partner1' },
    });
    await req(`/api/plans/${coupleRange.id}/toggle`, {
      method: 'POST',
      body: { index: 19, savedBy: 'partner2' },
    });
    const third = await req(`/api/plans/${coupleRange.id}/toggle`, {
      method: 'POST',
      body: { index: 29, savedBy: 'both' },
    });
    assert.equal(third.status, 200);
    const { stats } = third.data.plan;
    assert.equal(stats.savedAmount, 60);
    assert.equal(stats.partner1Saved, 25); // 10 + 30/2
    assert.equal(stats.partner2Saved, 35); // 20 + 30/2
    assert.equal(stats.partner1Count, 1);
    assert.equal(stats.partner2Count, 1);
    assert.equal(stats.bothCount, 1);
  });

  it('supports 2x Both Save toggle and custom couple goals', async () => {
    const couple10 = couplePlans[1];
    const doubled = await req(`/api/plans/${couple10.id}/config`, {
      method: 'PATCH',
      body: { params: { bothSave: true } },
    });
    assert.equal(doubled.status, 200);
    assert.equal(doubled.data.plan.targetAmount, 7300);
    assert.equal(doubled.data.plan.boxes[0].amount, 20);
    assert.equal(doubled.data.plan.boxes[0].expression, '₹10+₹10');

    // In 2x Both Save mode, toggling a tile always credits both partners 50/50 even if a single partner was sent
    const toggle2x = await req(`/api/plans/${couple10.id}/toggle`, {
      method: 'POST',
      body: { index: 0, savedBy: 'partner1' },
    });
    assert.equal(toggle2x.status, 200);
    assert.equal(toggle2x.data.plan.stats.partner1Saved, 10);
    assert.equal(toggle2x.data.plan.stats.partner2Saved, 10);
    assert.equal(toggle2x.data.plan.stats.bothCount, 1);

    const customCouple = await req('/api/plans/custom', {
      method: 'POST',
      body: { cause: 'Goa Honeymoon', targetAmount: 150000, days: 180, mode: 'couple' },
    });
    assert.equal(customCouple.status, 201);
    assert.equal(customCouple.data.plan.mode, 'couple');
    assert.equal(customCouple.data.plan.targetAmount, 150000);
  });
});

describe('CORS_ORIGINS, CSV Filename & API JSON 404', () => {
  it('returns JSON 404 for unknown /api routes', async () => {
    const res = await req('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.data.error, 'API endpoint not found');
  });

  it('uses moneysaving4u-savings-history.csv for history export', async () => {
    const res = await fetch(`${baseUrl}/api/history/export`, {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    assert.equal(res.status, 200);
    const disp = res.headers.get('content-disposition') || '';
    assert.ok(disp.includes('moneysaving4u-savings-history.csv'));
  });

  it('allows configured CORS_ORIGINS and rejects disallowed origins', async () => {
    const customApp = createApp({
      corsOrigins: ['https://moneysaving4u.com', 'https://www.moneysaving4u.com'],
    });
    let customServer;
    await new Promise((resolve) => {
      customServer = customApp.listen(0, '127.0.0.1', resolve);
    });
    try {
      const port = customServer.address().port;
      const okRes = await fetch(`http://127.0.0.1:${port}/api/health`, {
        headers: { Origin: 'https://moneysaving4u.com' },
      });
      assert.equal(okRes.status, 200);
      assert.equal(okRes.headers.get('access-control-allow-origin'), 'https://moneysaving4u.com');

      const badRes = await fetch(`http://127.0.0.1:${port}/api/health`, {
        headers: { Origin: 'https://evil.example.com' },
      });
      assert.equal(badRes.status, 200);
      assert.equal(badRes.headers.get('access-control-allow-origin'), null);
    } finally {
      await new Promise((resolve) => customServer.close(resolve));
    }
  });
});
