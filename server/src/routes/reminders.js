import express from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { ReminderLog } from '../models/ReminderLog.js';
import { SavingLog } from '../models/SavingLog.js';
import { env } from '../config/env.js';
import { getISTDateKey, getISTTimeHHMM, isOnOrBeforeDeadlineIST } from '../utils/istDate.js';
import {
  checkAndSendPendingReminderForUser,
  sendTestReminderEmail,
} from '../services/reminderService.js';

const router = express.Router();
router.use(requireAuth);

const emailActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  keyGenerator: (req) => String(req.user?._id || req.ip),
  message: { error: 'Too many test/check email requests. Please wait 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/logs', async (req, res, next) => {
  try {
    const todayKey = getISTDateKey();
    const [logs, todayCount] = await Promise.all([
      ReminderLog.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(25).lean(),
      SavingLog.countDocuments({ userId: req.user._id, dateKey: todayKey }),
    ]);

    res.json({
      smtpConfigured: Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
      currentISTDate: todayKey,
      currentISTTime: getISTTimeHHMM(),
      isBefore10PMIST: isOnOrBeforeDeadlineIST('22:00'),
      savedToday: todayCount > 0,
      reminderSettings: req.user.reminderSettings,
      logs,
    });
  } catch (err) {
    next(err);
  }
});

router.put('/settings', async (req, res, next) => {
  try {
    const schema = z.object({
      enabled: z.boolean(),
      reminderTimeIST: z
        .string()
        .regex(/^([01]\d|2[0-2]):[0-5]\d$/, 'Use HH:mm format')
        .refine((v) => v <= '22:00', 'Reminder time must be on or before 22:00 (10:00 PM IST)'),
      sendCompletionConfirmation: z.boolean(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reminder settings.' });
    }

    req.user.reminderSettings = {
      ...parsed.data,
      deadlineTimeIST: '22:00',
    };
    await req.user.save();
    res.json({ reminderSettings: req.user.reminderSettings });
  } catch (err) {
    next(err);
  }
});

router.post('/test', emailActionLimiter, async (req, res, next) => {
  try {
    const log = await sendTestReminderEmail(req.user);
    res.json({ log });
  } catch (err) {
    next(err);
  }
});

router.post('/check-now', emailActionLimiter, async (req, res, next) => {
  try {
    const result = await checkAndSendPendingReminderForUser(req.user, getISTDateKey());
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
