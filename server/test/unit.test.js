import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { BUILTIN_PRESETS, COUPLE_PRESETS, generatePlanBoxes } from '../src/utils/planGenerator.js';

describe('Plan Generators & Express Routing / CORS (DB-free)', () => {
  it('computes exact sums for core saving plans', () => {
    assert.equal(
      generatePlanBoxes('daily_10', { days: 365 }).reduce((a, b) => a + b.amount, 0),
      3650
    );
    assert.equal(
      generatePlanBoxes('daily_20', { days: 365 }).reduce((a, b) => a + b.amount, 0),
      7300
    );
    assert.equal(
      generatePlanBoxes('range_step', { days: 365, params: { startAmount: 1, step: 1 } }).reduce(
        (a, b) => a + b.amount,
        0
      ),
      66795
    );
    assert.equal(
      generatePlanBoxes('weekly_52', { days: 52, params: { baseAmount: 100, reverse: false } }).reduce(
        (a, b) => a + b.amount,
        0
      ),
      137800
    );
  });

  it('matches all Phase 2 landing-page schedules and totals from planGenerator.js', () => {
    const sum = (boxes) => boxes.reduce((a, b) => a + b.amount, 0);

    // Daily 10 & Daily 20 across all UI duration options (30, 90, 180, 365) + 2x Both Save
    for (const [days, exp10, exp20] of [
      [30, 300, 600],
      [90, 900, 1800],
      [180, 1800, 3600],
      [365, 3650, 7300],
    ]) {
      assert.equal(sum(generatePlanBoxes('daily_10', { days })), exp10);
      assert.equal(sum(generatePlanBoxes('daily_10', { days, params: { bothSave: true } })), exp10 * 2);
      assert.equal(sum(generatePlanBoxes('daily_20', { days })), exp20);
      assert.equal(sum(generatePlanBoxes('daily_20', { days, params: { bothSave: true } })), exp20 * 2);
    }

    // Parameterized 1->365 default, 2x Both Save, and custom example
    assert.equal(sum(generatePlanBoxes('range_step', { days: 365, params: { startAmount: 1, step: 1 } })), 66795);
    assert.equal(
      sum(generatePlanBoxes('range_step', { days: 365, params: { startAmount: 1, step: 1, bothSave: true } })),
      133590
    );
    assert.equal(sum(generatePlanBoxes('range_step', { days: 100, params: { startAmount: 5, step: 5 } })), 25250);

    // 52-Week Escalator ascending, reverse, and base comparisons (50, 100, 200, 500)
    for (const [baseAmount, expectedTotal] of [
      [50, 68900],
      [100, 137800],
      [200, 275600],
      [500, 689000],
    ]) {
      const asc = generatePlanBoxes('weekly_52', { days: 52, params: { baseAmount, reverse: false } });
      const rev = generatePlanBoxes('weekly_52', { days: 52, params: { baseAmount, reverse: true } });
      assert.equal(asc.length, 52);
      assert.equal(rev.length, 52);
      assert.equal(sum(asc), expectedTotal);
      assert.equal(sum(rev), expectedTotal);
      assert.equal(asc[0].amount, baseAmount);
      assert.equal(asc[51].amount, baseAmount * 52);
      assert.equal(rev[0].amount, baseAmount * 52);
      assert.equal(rev[51].amount, baseAmount);
    }

    // Target grids (1L, 2L, 5L), exact 2L 365-tile counts, and custom goals
    assert.equal(sum(generatePlanBoxes('lakh_1', { days: 365 })), 100000);
    const lakh2 = generatePlanBoxes('lakh_2', { days: 365 });
    assert.equal(lakh2.length, 365);
    assert.equal(sum(lakh2), 200000);
    const counts = new Map();
    for (const box of lakh2) counts.set(box.amount, (counts.get(box.amount) || 0) + 1);
    assert.deepEqual(Object.fromEntries(counts), {
      100: 50,
      200: 50,
      300: 50,
      500: 80,
      700: 50,
      1000: 65,
      1500: 20,
    });
    assert.equal(sum(generatePlanBoxes('lakh_5', { days: 365 })), 500000);

    // Custom goal examples
    for (const [targetAmount, days] of [
      [50000, 90],
      [100000, 180],
      [300000, 365],
    ]) {
      const custom = generatePlanBoxes('custom', { targetAmount, days });
      assert.equal(custom.length, days);
      assert.equal(sum(custom), targetAmount);
    }

    // Built-in & Couple preset counts match 8 + 8
    assert.equal(BUILTIN_PRESETS.length, 8);
    assert.equal(COUPLE_PRESETS.length, 8);
  });

  it('allows configured CORS_ORIGINS, rejects unknown origins, and returns JSON 404 for unknown /api routes', async () => {
    const app = createApp({
      nodeEnv: 'production',
      corsOrigins: ['https://moneysaving4u.com', 'https://www.moneysaving4u.com'],
    });
    let server;
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', resolve);
    });
    try {
      const port = server.address().port;

      const allowed = await fetch(`http://127.0.0.1:${port}/api/health`, {
        headers: { Origin: 'https://moneysaving4u.com' },
      });
      assert.equal(allowed.status, 200);
      assert.equal(allowed.headers.get('access-control-allow-origin'), 'https://moneysaving4u.com');

      const blocked = await fetch(`http://127.0.0.1:${port}/api/health`, {
        headers: { Origin: 'https://evil.example.com' },
      });
      assert.equal(blocked.status, 200);
      assert.equal(blocked.headers.get('access-control-allow-origin'), null);

      const notFound = await fetch(`http://127.0.0.1:${port}/api/non-existent-endpoint`);
      assert.equal(notFound.status, 404);
      const body = await notFound.json();
      assert.equal(body.error, 'API endpoint not found');
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('allows localhost:5173 only when NODE_ENV is not production and sets same-origin-allow-popups COOP', async () => {
    const devApp = createApp({
      nodeEnv: 'development',
      corsOrigins: ['https://moneysaving4u.com'],
    });
    let devServer;
    await new Promise((resolve) => {
      devServer = devApp.listen(0, '127.0.0.1', resolve);
    });
    try {
      const port = devServer.address().port;
      const preflight = await fetch(`http://127.0.0.1:${port}/api/auth/google`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:5173',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type',
        },
      });
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get('access-control-allow-origin'), 'http://localhost:5173');
      assert.equal(preflight.headers.get('cross-origin-opener-policy'), 'same-origin-allow-popups');
    } finally {
      await new Promise((resolve) => devServer.close(resolve));
    }

    const prodApp = createApp({
      nodeEnv: 'production',
      corsOrigins: ['https://moneysaving4u.com'],
    });
    let prodServer;
    await new Promise((resolve) => {
      prodServer = prodApp.listen(0, '127.0.0.1', resolve);
    });
    try {
      const port = prodServer.address().port;
      const prodPreflight = await fetch(`http://127.0.0.1:${port}/api/auth/google`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:5173',
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'Content-Type',
        },
      });
      assert.ok(prodPreflight.status === 200 || prodPreflight.status === 204);
      assert.equal(prodPreflight.headers.get('access-control-allow-origin'), null);
    } finally {
      await new Promise((resolve) => prodServer.close(resolve));
    }
  });
});
