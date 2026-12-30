import { SavingPlan } from '../models/SavingPlan.js';
import { BUILTIN_PRESETS, generatePlanBoxes } from '../utils/planGenerator.js';

export async function ensureUserDefaultPlans(userId) {
  const existing = await SavingPlan.find({ userId }, { planKey: 1 }).lean();
  const existingKeys = new Set(existing.map((p) => p.planKey));

  const toInsert = [];
  for (const preset of BUILTIN_PRESETS) {
    if (!existingKeys.has(preset.planKey)) {
      const boxes = generatePlanBoxes(preset.planType, {
        days: preset.defaultDays,
        targetAmount: preset.targetAmount,
        params: preset.params,
      });
      const computedTarget =
        preset.planType === 'no_spend'
          ? preset.targetAmount || 25000
          : boxes.reduce((acc, b) => acc + b.amount, 0);

      toInsert.push({
        userId,
        planKey: preset.planKey,
        planType: preset.planType,
        title: preset.title,
        cause: '',
        days: preset.defaultDays,
        targetAmount: computedTarget,
        params: preset.params || {},
        isCustom: false,
        checkedTiles: [],
        noSpendEntries: [],
      });
    }
  }

  if (toInsert.length > 0) {
    await SavingPlan.insertMany(toInsert, { ordered: false }).catch(() => {});
  }
}
