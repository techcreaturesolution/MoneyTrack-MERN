/**
 * Deterministic milestone box generator for all MoneyTrack saving plans.
 * Every box has { index, amount, label?, expression?, factorA?, factorB? }.
 */

export function seededShuffle(arr, seed) {
  const result = arr.slice();
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s = 123456;
  const next = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createRng(seed) {
  let s = Math.abs(Math.floor(seed)) % 2147483647;
  if (s <= 0) s = 98765;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function fillArr(count, value) {
  return Array.from({ length: count }, () => value);
}

/**
 * Balanced dynamic generator summing EXACTLY to target across totalDays.
 * Matches the reference Money Track distribution (including exact ₹2,00,000 / 365 layout).
 */
export function generateBalancedBoxes(target, days) {
  const totalDays = Math.max(7, Math.min(3650, Math.round(Number(days) || 365)));
  const cleanTarget = Math.max(100, Math.round(Number(target) || 100000));
  let raw = [];

  if (cleanTarget === 200000 && totalDays === 365) {
    raw = [
      ...fillArr(50, 100),
      ...fillArr(50, 200),
      ...fillArr(50, 300),
      ...fillArr(80, 500),
      ...fillArr(50, 700),
      ...fillArr(65, 1000),
      ...fillArr(20, 1500),
    ];
    return seededShuffle(raw, 200365).map((amount, index) => ({ index, amount }));
  }

  const avg = cleanTarget / totalDays;
  const multipliers = [0.3, 0.55, 0.8, 1.0, 1.25, 1.55, 2.0];
  const weights = [0.12, 0.16, 0.18, 0.22, 0.15, 0.11, 0.06];
  const step =
    avg >= 10000
      ? 1000
      : avg >= 5000
        ? 500
        : avg >= 2000
          ? 250
          : avg >= 500
            ? 100
            : avg >= 150
              ? 25
              : 10;

  let remaining = totalDays;
  for (let i = 0; i < multipliers.length; i++) {
    const count = i === multipliers.length - 1 ? remaining : Math.round(totalDays * weights[i]);
    const val = Math.max(1, Math.round((avg * multipliers[i]) / step) * step);
    for (let c = 0; c < Math.max(0, count); c++) raw.push(val);
    remaining -= Math.max(0, count);
  }
  while (raw.length < totalDays) raw.push(Math.max(1, Math.round(avg)));
  while (raw.length > totalDays) raw.pop();

  let sum = raw.reduce((a, b) => a + b, 0);
  let diff = cleanTarget - sum;

  if (Math.abs(diff) >= totalDays) {
    const perBox = Math.trunc(diff / totalDays);
    for (let k = 0; k < raw.length; k++) {
      raw[k] = Math.max(1, raw[k] + perBox);
    }
    sum = raw.reduce((a, b) => a + b, 0);
    diff = cleanTarget - sum;
  }

  let idx = 0;
  const safety = Math.abs(diff) + totalDays * 4;
  while (diff !== 0 && idx < safety) {
    const pos = idx % raw.length;
    if (diff > 0) {
      raw[pos] += 1;
      diff -= 1;
    } else if (raw[pos] > 1) {
      raw[pos] -= 1;
      diff += 1;
    }
    idx++;
  }

  return seededShuffle(raw, cleanTarget + totalDays * 31).map((amount, index) => ({ index, amount }));
}

export function generatePlanBoxes(planType, options = {}) {
  const days = Math.max(7, Math.min(3650, Math.round(Number(options.days) || 365)));
  const params = options.params || {};

  const multiplier = params.bothSave ? 2 : 1;

  switch (planType) {
    case 'daily_10':
      return Array.from({ length: days }, (_, index) => ({
        index,
        amount: 10 * multiplier,
        expression: multiplier === 2 ? '₹10+₹10' : '',
        label: `Day ${index + 1}`,
      }));

    case 'daily_20':
      return Array.from({ length: days }, (_, index) => ({
        index,
        amount: 20 * multiplier,
        expression: multiplier === 2 ? '₹20+₹20' : '',
        label: `Day ${index + 1}`,
      }));

    case 'random_mul': {
      const minA = Math.max(1, Math.min(100, Math.round(Number(params.minA ?? 1))));
      const maxA = Math.max(minA, Math.min(100, Math.round(Number(params.maxA ?? 10))));
      const minB = Math.max(1, Math.min(100, Math.round(Number(params.minB ?? 1))));
      const maxB = Math.max(minB, Math.min(100, Math.round(Number(params.maxB ?? 10))));
      const seed = Number(params.seed || 424242);
      const rand = createRng(seed);
      return Array.from({ length: days }, (_, index) => {
        const factorA = minA + Math.floor(rand() * (maxA - minA + 1));
        const factorB = minB + Math.floor(rand() * (maxB - minB + 1));
        return {
          index,
          amount: factorA * factorB,
          factorA,
          factorB,
          expression: `${factorA}×${factorB}`,
        };
      });
    }

    case 'lakh_1':
      return generateBalancedBoxes(100000, days);

    case 'lakh_2':
      return generateBalancedBoxes(200000, days);

    case 'lakh_5':
      return generateBalancedBoxes(500000, days);

    case 'range_step': {
      const startAmount = Math.max(1, Math.min(10000, Math.round(Number(params.startAmount ?? 1))));
      const step = Math.max(1, Math.min(10000, Math.round(Number(params.step ?? 1))));
      return Array.from({ length: days }, (_, index) => {
        const base = startAmount + index * step;
        return {
          index,
          amount: base * multiplier,
          expression: multiplier === 2 ? `₹${base}×2` : '',
          label: `#${index + 1}`,
        };
      });
    }

    case 'weekly_52': {
      const weeks = Math.max(4, Math.min(104, Math.round(Number(options.days) || 52)));
      const baseAmount = Math.max(10, Math.min(10000, Math.round(Number(params.baseAmount ?? 100))));
      const reverse = Boolean(params.reverse);
      return Array.from({ length: weeks }, (_, index) => {
        const multiplier = reverse ? weeks - index : index + 1;
        return {
          index,
          amount: baseAmount * multiplier,
          label: `W${index + 1}`,
        };
      });
    }

    case 'no_spend':
      return [];

    case 'custom':
    default:
      return generateBalancedBoxes(options.targetAmount || 100000, days);
  }
}

export const BUILTIN_PRESETS = [
  {
    planKey: 'daily_10',
    planType: 'daily_10',
    title: 'Daily ₹10 Saving',
    shortLabel: '₹10 / Day',
    defaultDays: 365,
    params: {},
  },
  {
    planKey: 'daily_20',
    planType: 'daily_20',
    title: 'Daily ₹20 Saving',
    shortLabel: '₹20 / Day',
    defaultDays: 365,
    params: {},
  },
  {
    planKey: 'random_mul',
    planType: 'random_mul',
    title: 'Random × Random Saving',
    shortLabel: 'Random × Random',
    defaultDays: 100,
    params: { minA: 1, maxA: 10, minB: 1, maxB: 10, seed: 424242 },
  },
  {
    planKey: 'lakh_1',
    planType: 'lakh_1',
    title: '₹1 Lakh Saving',
    shortLabel: '₹1 Lakh',
    defaultDays: 365,
    targetAmount: 100000,
    params: {},
  },
  {
    planKey: 'lakh_2',
    planType: 'lakh_2',
    title: '₹2 Lakh Saving',
    shortLabel: '₹2 Lakh',
    defaultDays: 365,
    targetAmount: 200000,
    params: {},
  },
  {
    planKey: 'range_step',
    planType: 'range_step',
    title: '₹1 to ₹365 Saving',
    shortLabel: '₹1 → ₹365',
    defaultDays: 365,
    params: { startAmount: 1, step: 1 },
  },
  {
    planKey: 'weekly_52',
    planType: 'weekly_52',
    title: '52-Week Escalator',
    shortLabel: '52-Week',
    defaultDays: 52,
    params: { baseAmount: 100, reverse: false },
  },
  {
    planKey: 'no_spend',
    planType: 'no_spend',
    mode: 'solo',
    priority: 8,
    title: 'No-Spend Day Jar',
    shortLabel: 'No-Spend Jar',
    defaultDays: 365,
    targetAmount: 25000,
    params: {},
  },
];

export const COUPLE_PRESETS = [
  {
    planKey: 'couple_range_step',
    planType: 'range_step',
    mode: 'couple',
    priority: 1,
    title: 'Couple ₹1 to ₹365 Saving',
    shortLabel: 'Couple ₹1→₹365',
    defaultDays: 365,
    params: { startAmount: 1, step: 1, bothSave: false },
  },
  {
    planKey: 'couple_daily_10',
    planType: 'daily_10',
    mode: 'couple',
    priority: 2,
    title: 'Couple Daily ₹10 Saving',
    shortLabel: 'Couple ₹10/Day',
    defaultDays: 365,
    params: { bothSave: false },
  },
  {
    planKey: 'couple_daily_20',
    planType: 'daily_20',
    mode: 'couple',
    priority: 3,
    title: 'Couple Daily ₹20 Saving',
    shortLabel: 'Couple ₹20/Day',
    defaultDays: 365,
    params: { bothSave: false },
  },
  {
    planKey: 'couple_random_mul',
    planType: 'random_mul',
    mode: 'couple',
    priority: 4,
    title: 'Couple Random × Random',
    shortLabel: 'Couple Random×',
    defaultDays: 100,
    params: { minA: 1, maxA: 10, minB: 1, maxB: 10, seed: 777101 },
  },
  {
    planKey: 'couple_lakh_1',
    planType: 'lakh_1',
    mode: 'couple',
    priority: 5,
    title: 'Couple ₹1 Lakh Goal',
    shortLabel: 'Couple ₹1L',
    defaultDays: 365,
    targetAmount: 100000,
    params: {},
  },
  {
    planKey: 'couple_lakh_2',
    planType: 'lakh_2',
    mode: 'couple',
    priority: 6,
    title: 'Couple ₹2 Lakh Goal',
    shortLabel: 'Couple ₹2L',
    defaultDays: 365,
    targetAmount: 200000,
    params: {},
  },
  {
    planKey: 'couple_weekly_52',
    planType: 'weekly_52',
    mode: 'couple',
    priority: 7,
    title: 'Couple 52-Week Escalator',
    shortLabel: 'Couple 52-Wk',
    defaultDays: 52,
    params: { baseAmount: 100, reverse: false },
  },
  {
    planKey: 'couple_lakh_5',
    planType: 'lakh_5',
    mode: 'couple',
    priority: 8,
    title: 'Couple ₹5 Lakh Dream Fund',
    shortLabel: 'Couple ₹5L',
    defaultDays: 365,
    targetAmount: 500000,
    params: {},
  },
];
