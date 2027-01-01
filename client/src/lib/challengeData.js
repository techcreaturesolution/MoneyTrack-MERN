import {
  BUILTIN_PRESETS,
  COUPLE_PRESETS,
  generatePlanBoxes,
} from '../../../server/src/utils/planGenerator.js';

export const DURATION_OPTIONS = [30, 90, 180, 365];

export function sumBoxes(boxes) {
  return boxes.reduce((acc, box) => acc + box.amount, 0);
}

export function formatRupees(value) {
  return '₹' + Math.round(Number(value) || 0).toLocaleString('en-IN');
}

export function getDailyPresetSummaries() {
  const daily10ByDuration = DURATION_OPTIONS.map((days) => {
    const boxes = generatePlanBoxes('daily_10', { days });
    const bothBoxes = generatePlanBoxes('daily_10', { days, params: { bothSave: true } });
    return {
      days,
      total: sumBoxes(boxes),
      perDay: boxes[0]?.amount || 10,
      bothTotal: sumBoxes(bothBoxes),
      bothPerDay: bothBoxes[0]?.amount || 20,
    };
  });

  const daily20ByDuration = DURATION_OPTIONS.map((days) => {
    const boxes = generatePlanBoxes('daily_20', { days });
    const bothBoxes = generatePlanBoxes('daily_20', { days, params: { bothSave: true } });
    return {
      days,
      total: sumBoxes(boxes),
      perDay: boxes[0]?.amount || 20,
      bothTotal: sumBoxes(bothBoxes),
      bothPerDay: bothBoxes[0]?.amount || 40,
    };
  });

  const rangeDefaultBoxes = generatePlanBoxes('range_step', {
    days: 365,
    params: { startAmount: 1, step: 1 },
  });
  const rangeBothBoxes = generatePlanBoxes('range_step', {
    days: 365,
    params: { startAmount: 1, step: 1, bothSave: true },
  });
  const rangeCustomBoxes = generatePlanBoxes('range_step', {
    days: 100,
    params: { startAmount: 5, step: 5 },
  });

  return {
    daily10ByDuration,
    daily20ByDuration,
    rangeDefault: {
      days: rangeDefaultBoxes.length,
      start: rangeDefaultBoxes[0]?.amount || 1,
      end: rangeDefaultBoxes[rangeDefaultBoxes.length - 1]?.amount || 365,
      total: sumBoxes(rangeDefaultBoxes),
      average: Math.round(sumBoxes(rangeDefaultBoxes) / rangeDefaultBoxes.length),
    },
    rangeBoth: {
      days: rangeBothBoxes.length,
      start: rangeBothBoxes[0]?.amount || 2,
      end: rangeBothBoxes[rangeBothBoxes.length - 1]?.amount || 730,
      total: sumBoxes(rangeBothBoxes),
    },
    rangeCustomExample: {
      days: rangeCustomBoxes.length,
      start: rangeCustomBoxes[0]?.amount || 5,
      end: rangeCustomBoxes[rangeCustomBoxes.length - 1]?.amount || 500,
      total: sumBoxes(rangeCustomBoxes),
    },
  };
}

export function getWeekly52Schedule({ baseAmount = 100, reverse = false } = {}) {
  const boxes = generatePlanBoxes('weekly_52', {
    days: 52,
    params: { baseAmount, reverse },
  });
  const total = sumBoxes(boxes);
  return {
    baseAmount,
    reverse,
    weeks: boxes.map((box, idx) => ({
      weekNumber: idx + 1,
      label: box.label,
      amount: box.amount,
    })),
    total,
    averagePerWeek: Math.round(total / boxes.length),
    firstWeekAmount: boxes[0]?.amount || 0,
    lastWeekAmount: boxes[boxes.length - 1]?.amount || 0,
  };
}

export function getWeekly52BaseComparisons() {
  return [50, 100, 200, 500].map((baseAmount) => {
    const asc = getWeekly52Schedule({ baseAmount, reverse: false });
    const rev = getWeekly52Schedule({ baseAmount, reverse: true });
    return {
      baseAmount,
      firstWeekAsc: asc.firstWeekAmount,
      lastWeekAsc: asc.lastWeekAmount,
      firstWeekRev: rev.firstWeekAmount,
      lastWeekRev: rev.lastWeekAmount,
      total: asc.total,
      averagePerWeek: asc.averagePerWeek,
    };
  });
}

export function getLakh2Breakdown() {
  const boxes = generatePlanBoxes('lakh_2', { days: 365 });
  const counts = new Map();
  for (const box of boxes) {
    counts.set(box.amount, (counts.get(box.amount) || 0) + 1);
  }
  return {
    days: boxes.length,
    total: sumBoxes(boxes),
    tiers: Array.from(counts.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([amount, count]) => ({
        amount,
        count,
        subtotal: amount * count,
      })),
  };
}

export function getAllChallengeComparisons() {
  const soloRows = BUILTIN_PRESETS.map((preset) => {
    const boxes = generatePlanBoxes(preset.planType, {
      days: preset.defaultDays,
      targetAmount: preset.targetAmount,
      params: preset.params,
    });
    const total = preset.planType === 'no_spend' ? preset.targetAmount : sumBoxes(boxes);
    return {
      planKey: preset.planKey,
      planType: preset.planType,
      title: preset.title,
      shortLabel: preset.shortLabel,
      defaultDays: preset.defaultDays,
      boxCount: boxes.length,
      total,
      average: Math.round(total / Math.max(1, preset.defaultDays)),
    };
  });

  const coupleRows = COUPLE_PRESETS.map((preset) => {
    const boxes = generatePlanBoxes(preset.planType, {
      days: preset.defaultDays,
      targetAmount: preset.targetAmount,
      params: preset.params,
    });
    const total = sumBoxes(boxes);
    return {
      planKey: preset.planKey,
      planType: preset.planType,
      priority: preset.priority,
      title: preset.title,
      defaultDays: preset.defaultDays,
      total,
    };
  });

  return { soloRows, coupleRows };
}

export function getCustomGoalExamples() {
  return [
    { label: 'Emergency buffer', targetAmount: 50000, days: 90 },
    { label: 'Festival or travel goal', targetAmount: 100000, days: 180 },
    { label: 'Annual personal fund', targetAmount: 300000, days: 365 },
  ].map((item) => {
    const boxes = generatePlanBoxes('custom', {
      targetAmount: item.targetAmount,
      days: item.days,
    });
    const amounts = boxes.map((b) => b.amount);
    return {
      ...item,
      actualTotal: sumBoxes(boxes),
      tileCount: boxes.length,
      minTile: Math.min(...amounts),
      maxTile: Math.max(...amounts),
      avgPerDay: Math.round(sumBoxes(boxes) / boxes.length),
    };
  });
}
