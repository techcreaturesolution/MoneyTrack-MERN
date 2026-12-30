import express from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { SavingPlan } from '../models/SavingPlan.js';
import { SavingLog } from '../models/SavingLog.js';
import { ArchivedPlan } from '../models/ArchivedPlan.js';
import { requireAuth } from '../middleware/auth.js';
import { ensureUserDefaultPlans } from '../services/planSeedService.js';
import { generatePlanBoxes } from '../utils/planGenerator.js';
import { getISTDateKey, isOnOrBeforeDeadlineIST } from '../utils/istDate.js';
import { sendCompletionEmailIfEligible } from '../services/reminderService.js';

const router = express.Router();
router.use(requireAuth);

function stableStringify(obj) {
  if (!obj || typeof obj !== 'object') return JSON.stringify(obj ?? null);
  const sorted = {};
  for (const key of Object.keys(obj).sort()) {
    sorted[key] = obj[key];
  }
  return JSON.stringify(sorted);
}

function enrichPlan(planDoc) {
  const plan = planDoc.toObject ? planDoc.toObject() : planDoc;
  const boxes = generatePlanBoxes(plan.planType, {
    days: plan.days,
    targetAmount: plan.targetAmount,
    params: plan.params,
  });

  const todayKey = getISTDateKey();
  const checkedMap = {};
  let savedAmount = 0;
  let todaySaved = 0;
  let completedCount = 0;
  let partner1Saved = 0;
  let partner2Saved = 0;
  let partner1Count = 0;
  let partner2Count = 0;
  let bothCount = 0;

  if (plan.planType === 'no_spend') {
    const entries = plan.noSpendEntries || [];
    for (const entry of entries) {
      savedAmount += entry.amount;
      completedCount += 1;
      if (entry.dateKey === todayKey) todaySaved += entry.amount;
    }
  } else {
    for (const item of plan.checkedTiles || []) {
      if (item.index >= 0 && item.index < boxes.length) {
        checkedMap[item.index] = item;
        savedAmount += item.amount;
        completedCount += 1;
        if (item.dateKey === todayKey) todaySaved += item.amount;

        if (plan.mode === 'couple') {
          if (item.savedBy === 'partner1') {
            partner1Saved += item.amount;
            partner1Count += 1;
          } else if (item.savedBy === 'partner2') {
            partner2Saved += item.amount;
            partner2Count += 1;
          } else {
            partner1Saved += item.amount / 2;
            partner2Saved += item.amount / 2;
            bothCount += 1;
          }
        }
      }
    }
  }

  const computedTarget =
    plan.planType === 'no_spend'
      ? plan.targetAmount || 25000
      : boxes.reduce((acc, b) => acc + b.amount, 0);

  return {
    id: String(plan._id),
    mode: plan.mode || 'solo',
    priority: plan.priority ?? 100,
    planKey: plan.planKey,
    planType: plan.planType,
    title: plan.title,
    cause: plan.cause || '',
    days: plan.days,
    targetAmount: computedTarget,
    params: plan.params || {},
    isCustom: Boolean(plan.isCustom),
    boxes,
    checkedTiles: plan.checkedTiles || [],
    checkedMap,
    noSpendEntries: plan.noSpendEntries || [],
    stats: {
      savedAmount,
      remainingAmount: Math.max(0, computedTarget - savedAmount),
      completedCount,
      totalBoxes: plan.planType === 'no_spend' ? completedCount : boxes.length,
      todaySaved,
      percent: computedTarget > 0 ? Math.min(100, Number(((savedAmount / computedTarget) * 100).toFixed(1))) : 0,
      ...(plan.mode === 'couple'
        ? {
            partner1Saved: Number(partner1Saved.toFixed(2)),
            partner2Saved: Number(partner2Saved.toFixed(2)),
            partner1Count,
            partner2Count,
            bothCount,
            partner1Share: savedAmount > 0 ? Math.round((partner1Saved / savedAmount) * 100) : 50,
            partner2Share: savedAmount > 0 ? Math.round((partner2Saved / savedAmount) * 100) : 50,
          }
        : {}),
    },
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

router.get('/', async (req, res, next) => {
  try {
    await ensureUserDefaultPlans(req.user._id);
    const plans = await SavingPlan.find({ userId: req.user._id }).sort({
      mode: -1,
      isCustom: 1,
      priority: 1,
      createdAt: 1,
    });
    res.json({ plans: plans.map(enrichPlan) });
  } catch (err) {
    next(err);
  }
});

router.post('/custom', async (req, res, next) => {
  try {
    const schema = z.object({
      cause: z.string().trim().max(50).optional().default(''),
      targetAmount: z.coerce.number().int().min(500).max(100000000),
      days: z.coerce.number().int().min(7).max(3650),
      mode: z.enum(['solo', 'couple']).optional().default('solo'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid custom goal.' });
    }

    const { cause, targetAmount, days, mode } = parsed.data;
    if (targetAmount < days) {
      return res.status(400).json({
        error: `Target amount (₹${targetAmount}) must be at least ₹1 per day (${days} days).`,
      });
    }

    const prefix = mode === 'couple' ? 'couple_custom' : 'custom';
    const planKey = `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const title = cause
      ? cause
      : mode === 'couple'
        ? `Couple ₹${targetAmount.toLocaleString('en-IN')} Goal`
        : `₹${targetAmount.toLocaleString('en-IN')} Goal`;

    const plan = await SavingPlan.create({
      userId: req.user._id,
      mode,
      priority: 100,
      planKey,
      planType: 'custom',
      title,
      cause,
      days,
      targetAmount,
      params: {},
      isCustom: true,
      checkedTiles: [],
    });

    res.status(201).json({ plan: enrichPlan(plan) });
  } catch (err) {
    next(err);
  }
});

/**
 * Update plan duration or parameters (e.g., Random×Random min/max/seed, 1-to-365 start/step/days, 52-week base/reverse).
 */
router.patch('/:planId/config', async (req, res, next) => {
  try {
    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan) return res.status(404).json({ error: 'Saving plan not found.' });

    const schema = z.object({
      days: z.coerce.number().int().min(4).max(3650).optional(),
      targetAmount: z.coerce.number().int().min(500).max(100000000).optional(),
      params: z.record(z.any()).optional(),
      resetProgress: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid config.' });
    }

    const { days, targetAmount, params, resetProgress } = parsed.data;
    const nextDays = days !== undefined ? days : plan.days;
    const nextTarget = targetAmount !== undefined ? targetAmount : plan.targetAmount;
    const currentParams = plan.params || {};
    const mergedParams = params !== undefined ? { ...currentParams, ...params } : currentParams;

    if (plan.planType === 'custom' && nextTarget < nextDays) {
      return res.status(400).json({
        error: `Target amount (₹${nextTarget}) must be at least ₹1 per day (${nextDays} days).`,
      });
    }

    const daysChanged = nextDays !== plan.days;
    const paramsChanged = stableStringify(mergedParams) !== stableStringify(currentParams);
    const targetChanged = plan.planType === 'custom' && nextTarget !== plan.targetAmount;
    const shapeChanged = daysChanged || paramsChanged || targetChanged;

    // Only archive & reset progress when settings actually changed or resetProgress was explicitly requested
    const prevSaved = (plan.checkedTiles || []).reduce((acc, t) => acc + t.amount, 0);
    if ((resetProgress || shapeChanged) && prevSaved > 0 && plan.planType !== 'no_spend') {
      await ArchivedPlan.create({
        userId: req.user._id,
        mode: plan.mode || 'solo',
        planKey: plan.planKey,
        planType: plan.planType,
        title: plan.title,
        cause: plan.cause,
        days: plan.days,
        targetAmount: plan.targetAmount,
        savedAmount: prevSaved,
        completedCount: plan.checkedTiles.length,
        reason: 'reset',
        startedAt: plan.createdAt,
      });
      plan.checkedTiles = [];
    }

    plan.days = nextDays;
    if (params !== undefined) {
      plan.params = mergedParams;
      plan.markModified('params');
    }

    if (plan.planType === 'no_spend' && targetAmount !== undefined) {
      plan.targetAmount = targetAmount;
    } else if (plan.planType === 'custom' && targetAmount !== undefined) {
      plan.targetAmount = targetAmount;
    } else {
      const boxes = generatePlanBoxes(plan.planType, {
        days: plan.days,
        targetAmount: plan.targetAmount,
        params: plan.params,
      });
      plan.targetAmount = boxes.reduce((acc, b) => acc + b.amount, 0);
    }

    await plan.save();
    res.json({ plan: enrichPlan(plan) });
  } catch (err) {
    next(err);
  }
});

/**
 * Toggle a milestone tile (check/uncheck) atomically and persist exact 1-to-1 SavingLog.
 */
router.post('/:planId/toggle', async (req, res, next) => {
  try {
    const schema = z.object({
      index: z.coerce.number().int().min(0),
      note: z.string().trim().max(120).optional().default(''),
      savedBy: z.enum(['self', 'partner1', 'partner2', 'both']).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid tile index is required.' });
    }

    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan) return res.status(404).json({ error: 'Saving plan not found.' });
    if (plan.planType === 'no_spend') {
      return res.status(400).json({ error: 'Use /no-spend endpoint for No-Spend Jar entries.' });
    }

    const boxes = generatePlanBoxes(plan.planType, {
      days: plan.days,
      targetAmount: plan.targetAmount,
      params: plan.params,
    });
    const tileIndex = parsed.data.index;
    if (tileIndex < 0 || tileIndex >= boxes.length) {
      return res.status(400).json({ error: 'Tile index out of range.' });
    }

    const box = boxes[tileIndex];
    const isCurrentlyChecked = plan.checkedTiles.some((t) => t.index === tileIndex);

    if (isCurrentlyChecked) {
      // Atomic uncheck: only the single request that actually pulls the tile deletes its exact SavingLog
      const prevPlan = await SavingPlan.findOneAndUpdate(
        { _id: plan._id, userId: req.user._id, 'checkedTiles.index': tileIndex },
        { $pull: { checkedTiles: { index: tileIndex } } },
        { new: false }
      );
      if (!prevPlan) {
        const latest = await SavingPlan.findById(plan._id);
        return res.json({ action: 'unchecked', amount: box.amount, reminderTriggered: false, plan: enrichPlan(latest) });
      }
      const removedTile = prevPlan.checkedTiles.find((t) => t.index === tileIndex);
      if (removedTile?.logId) {
        await SavingLog.deleteOne({ _id: removedTile.logId, userId: req.user._id });
      } else {
        // Fallback for any legacy tile without logId: delete only the most recent matching log
        const latestLog = await SavingLog.findOne({
          userId: req.user._id,
          planId: plan._id,
          tileIndex,
        }).sort({ timestamp: -1 });
        if (latestLog) await latestLog.deleteOne();
      }

      const updated = await SavingPlan.findById(plan._id);
      return res.json({
        action: 'unchecked',
        amount: box.amount,
        reminderTriggered: false,
        plan: enrichPlan(updated),
      });
    }

    // Atomic check: only succeeds if tileIndex is not already present (prevents rapid double-click duplicates)
    const dateKey = getISTDateKey();
    const now = new Date();
    const logId = new mongoose.Types.ObjectId();
    const planMode = plan.mode || 'solo';
    const savedBy =
      planMode === 'couple'
        ? plan.params?.bothSave
          ? 'both'
          : parsed.data.savedBy && parsed.data.savedBy !== 'self'
            ? parsed.data.savedBy
            : 'both'
        : 'self';
    const onOrBefore10PM = isOnOrBeforeDeadlineIST(
      req.user.reminderSettings?.deadlineTimeIST || '22:00',
      now
    );

    const updatedPlan = await SavingPlan.findOneAndUpdate(
      { _id: plan._id, userId: req.user._id, 'checkedTiles.index': { $ne: tileIndex } },
      {
        $push: {
          checkedTiles: {
            index: tileIndex,
            amount: box.amount,
            expression: box.expression || '',
            dateKey,
            timestamp: now,
            note: parsed.data.note || '',
            savedBy,
            logId,
          },
        },
      },
      { new: true }
    );

    if (!updatedPlan) {
      const latest = await SavingPlan.findById(plan._id);
      return res.json({
        action: 'checked',
        amount: box.amount,
        reminderTriggered: false,
        plan: enrichPlan(latest),
      });
    }

    const logEntry = await SavingLog.create({
      _id: logId,
      userId: req.user._id,
      mode: planMode,
      savedBy,
      planId: plan._id,
      planKey: plan.planKey,
      planType: plan.planType,
      planTitle: plan.title,
      tileIndex,
      amount: box.amount,
      expression: box.expression || '',
      note: parsed.data.note || '',
      dateKey,
      savedOnOrBefore10PM: onOrBefore10PM,
      timestamp: now,
    });

    const reminderLog = await sendCompletionEmailIfEligible(req.user, logEntry);
    res.json({
      action: 'checked',
      amount: box.amount,
      reminderTriggered: Boolean(reminderLog),
      plan: enrichPlan(updatedPlan),
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Log a No-Spend Day Jar saving entry.
 */
router.post('/:planId/no-spend', async (req, res, next) => {
  try {
    const schema = z.object({
      category: z.string().trim().min(1).max(60),
      amount: z.coerce.number().int().min(1).max(1000000),
      note: z.string().trim().max(120).optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid entry.' });
    }

    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan || plan.planType !== 'no_spend') {
      return res.status(404).json({ error: 'No-Spend Jar plan not found.' });
    }

    const dateKey = getISTDateKey();
    const now = new Date();
    const logId = new mongoose.Types.ObjectId();
    const onOrBefore10PM = isOnOrBeforeDeadlineIST(
      req.user.reminderSettings?.deadlineTimeIST || '22:00',
      now
    );

    plan.noSpendEntries.push({
      category: parsed.data.category,
      amount: parsed.data.amount,
      note: parsed.data.note,
      dateKey,
      timestamp: now,
      logId,
    });
    await plan.save();

    const logEntry = await SavingLog.create({
      _id: logId,
      userId: req.user._id,
      planId: plan._id,
      planKey: plan.planKey,
      planType: plan.planType,
      planTitle: plan.title,
      tileIndex: -1,
      amount: parsed.data.amount,
      expression: parsed.data.category,
      note: parsed.data.note,
      dateKey,
      savedOnOrBefore10PM: onOrBefore10PM,
      timestamp: now,
    });

    await sendCompletionEmailIfEligible(req.user, logEntry);
    res.status(201).json({ plan: enrichPlan(plan) });
  } catch (err) {
    next(err);
  }
});

router.delete('/:planId/no-spend/:entryId', async (req, res, next) => {
  try {
    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan || plan.planType !== 'no_spend') {
      return res.status(404).json({ error: 'No-Spend Jar plan not found.' });
    }
    const entry = plan.noSpendEntries.id(req.params.entryId);
    if (!entry) return res.status(404).json({ error: 'Entry not found.' });

    const { logId, amount, dateKey, category } = entry;
    entry.deleteOne();
    await plan.save();

    if (logId) {
      await SavingLog.deleteOne({ _id: logId, userId: req.user._id });
    } else {
      const latestLog = await SavingLog.findOne({
        userId: req.user._id,
        planId: plan._id,
        amount,
        dateKey,
        expression: category,
      }).sort({ timestamp: -1 });
      if (latestLog) await latestLog.deleteOne();
    }

    res.json({ plan: enrichPlan(plan) });
  } catch (err) {
    next(err);
  }
});

/**
 * Reset a plan: archives current progress to ArchivedPlan so past saving data is never lost.
 */
router.post('/:planId/reset', async (req, res, next) => {
  try {
    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan) return res.status(404).json({ error: 'Saving plan not found.' });

    const savedAmount =
      plan.planType === 'no_spend'
        ? (plan.noSpendEntries || []).reduce((acc, e) => acc + e.amount, 0)
        : (plan.checkedTiles || []).reduce((acc, t) => acc + t.amount, 0);
    const completedCount =
      plan.planType === 'no_spend' ? (plan.noSpendEntries || []).length : (plan.checkedTiles || []).length;

    if (savedAmount > 0) {
      await ArchivedPlan.create({
        userId: req.user._id,
        mode: plan.mode || 'solo',
        planKey: plan.planKey,
        planType: plan.planType,
        title: plan.title,
        cause: plan.cause,
        days: plan.days,
        targetAmount: plan.targetAmount,
        savedAmount,
        completedCount,
        reason: savedAmount >= plan.targetAmount ? 'completed' : 'reset',
        startedAt: plan.createdAt,
      });
    }

    plan.checkedTiles = [];
    plan.noSpendEntries = [];
    await plan.save();

    res.json({ plan: enrichPlan(plan), archivedSavedAmount: savedAmount });
  } catch (err) {
    next(err);
  }
});

router.delete('/:planId', async (req, res, next) => {
  try {
    const plan = await SavingPlan.findOne({ _id: req.params.planId, userId: req.user._id });
    if (!plan) return res.status(404).json({ error: 'Saving plan not found.' });
    if (!plan.isCustom) {
      return res.status(400).json({ error: 'Built-in plans cannot be deleted. Use reset instead.' });
    }

    const savedAmount = (plan.checkedTiles || []).reduce((acc, t) => acc + t.amount, 0);
    if (savedAmount > 0) {
      await ArchivedPlan.create({
        userId: req.user._id,
        mode: plan.mode || 'solo',
        planKey: plan.planKey,
        planType: plan.planType,
        title: plan.title,
        cause: plan.cause,
        days: plan.days,
        targetAmount: plan.targetAmount,
        savedAmount,
        completedCount: plan.checkedTiles.length,
        reason: 'deleted',
        startedAt: plan.createdAt,
      });
    }

    await plan.deleteOne();
    res.json({ deleted: true, id: String(plan._id) });
  } catch (err) {
    next(err);
  }
});

export default router;
