import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { generatePlanBoxes } from '../src/utils/planGenerator.js';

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
    authToken = res.data.token;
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
    const rangePlan = plans.find((p) => p.planType === 'range_step');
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
