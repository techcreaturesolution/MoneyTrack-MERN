import express from 'express';
import { SavingPlan } from '../models/SavingPlan.js';
import { SavingLog } from '../models/SavingLog.js';
import { ArchivedPlan } from '../models/ArchivedPlan.js';
import { requireAuth } from '../middleware/auth.js';
import { addDaysToDateKey, getISTDateKey } from '../utils/istDate.js';

const router = express.Router();
router.use(requireAuth);

function computeStreaks(uniqueDateKeysDesc, todayKey) {
  if (uniqueDateKeysDesc.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }
  const dateSet = new Set(uniqueDateKeysDesc);

  let cursor = dateSet.has(todayKey) ? todayKey : addDaysToDateKey(todayKey, -1);
  let currentStreak = 0;
  while (dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = addDaysToDateKey(cursor, -1);
  }

  const sortedAsc = [...dateSet].sort();
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < sortedAsc.length; i++) {
    if (addDaysToDateKey(sortedAsc[i - 1], 1) === sortedAsc[i]) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
}

router.get('/', async (req, res, next) => {
  try {
    const planKey = req.query.planKey ? String(req.query.planKey) : null;
    const limit = Math.min(200, Math.max(10, Number(req.query.limit || 50)));
    const offset = Math.max(0, Number(req.query.offset || 0));
    const todayKey = getISTDateKey();

    const [plans, allLogs, archivedPlans, archiveAgg] = await Promise.all([
      SavingPlan.find({ userId: req.user._id }).lean(),
      SavingLog.find({ userId: req.user._id }).sort({ timestamp: -1 }).lean(),
      ArchivedPlan.find({ userId: req.user._id }).sort({ archivedAt: -1 }).limit(50).lean(),
      ArchivedPlan.aggregate([
        { $match: { userId: req.user._id } },
        { $group: { _id: null, totalSaved: { $sum: '$savedAmount' }, totalCount: { $sum: 1 } } },
      ]),
    ]);

    let activeSaved = 0;
    for (const p of plans) {
      if (p.planType === 'no_spend') {
        activeSaved += (p.noSpendEntries || []).reduce((acc, e) => acc + e.amount, 0);
      } else {
        activeSaved += (p.checkedTiles || []).reduce((acc, t) => acc + t.amount, 0);
      }
    }
    const archivedSaved = archiveAgg[0]?.totalSaved || 0;

    const byDate = {};
    const byMonth = {};
    let todaySaved = 0;
    let savedTodayOnOrBefore10PM = false;

    for (const log of allLogs) {
      if (!byDate[log.dateKey]) {
        byDate[log.dateKey] = { dateKey: log.dateKey, amount: 0, count: 0, onOrBefore10PM: false };
      }
      byDate[log.dateKey].amount += log.amount;
      byDate[log.dateKey].count += 1;
      if (log.savedOnOrBefore10PM) byDate[log.dateKey].onOrBefore10PM = true;

      const month = log.dateKey.slice(0, 7);
      if (!byMonth[month]) byMonth[month] = { month, amount: 0, count: 0 };
      byMonth[month].amount += log.amount;
      byMonth[month].count += 1;

      if (log.dateKey === todayKey) {
        todaySaved += log.amount;
        if (log.savedOnOrBefore10PM) savedTodayOnOrBefore10PM = true;
      }
    }

    const uniqueDatesDesc = Object.keys(byDate).sort().reverse();
    const { currentStreak, longestStreak } = computeStreaks(uniqueDatesDesc, todayKey);

    const dailyHeatmap = [];
    for (let offsetDay = 29; offsetDay >= 0; offsetDay--) {
      const dk = addDaysToDateKey(todayKey, -offsetDay);
      dailyHeatmap.push(byDate[dk] || { dateKey: dk, amount: 0, count: 0, onOrBefore10PM: false });
    }

    const monthlyBreakdown = Object.values(byMonth)
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);

    const allFiltered = planKey ? allLogs.filter((l) => l.planKey === planKey) : allLogs;
    const paginatedLogs = allFiltered.slice(offset, offset + limit);

    res.json({
      summary: {
        totalSavedAllTime: activeSaved + archivedSaved,
        activeSaved,
        archivedSaved,
        todaySaved,
        savedTodayOnOrBefore10PM,
        currentStreak,
        longestStreak,
        totalSavingDays: uniqueDatesDesc.length,
        totalLogs: allLogs.length,
      },
      pagination: {
        offset,
        limit,
        totalFilteredLogs: allFiltered.length,
        hasMore: offset + paginatedLogs.length < allFiltered.length,
      },
      dailyHeatmap,
      monthlyBreakdown,
      recentLogs: paginatedLogs,
      archivedPlans,
    });
  } catch (err) {
    next(err);
  }
});

router.get('/export', async (req, res, next) => {
  try {
    const planKey = req.query.planKey ? String(req.query.planKey) : null;
    const query = { userId: req.user._id };
    if (planKey) query.planKey = planKey;

    const logs = await SavingLog.find(query).sort({ timestamp: -1 }).lean();
    const rows = [
      ['Date (IST)', 'Mode', 'Plan', 'Amount (INR)', 'Saved By', 'Expression/Tag', 'Before 10 PM IST', 'Timestamp'],
      ...logs.map((l) => [
        l.dateKey,
        l.mode === 'couple' ? 'Couple' : 'Solo',
        `"${String(l.planTitle || '').replace(/"/g, '""')}"`,
        l.amount,
        l.savedBy || 'self',
        `"${String(l.expression || '').replace(/"/g, '""')}"`,
        l.savedOnOrBefore10PM ? 'Yes' : 'No',
        l.timestamp instanceof Date ? l.timestamp.toISOString() : String(l.timestamp || ''),
      ]),
    ];

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="moneysaving4u-savings-history.csv"');
    res.send(rows.map((r) => r.join(',')).join('\n'));
  } catch (err) {
    next(err);
  }
});

export default router;
