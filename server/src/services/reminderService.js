import nodemailer from 'nodemailer';
import cron from 'node-cron';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { SavingLog } from '../models/SavingLog.js';
import { ReminderLog } from '../models/ReminderLog.js';
import { getISTDateKey, getISTTimeHHMM, isOnOrBeforeDeadlineIST } from '../utils/istDate.js';

let transporter = null;

function isSmtpConfigured() {
  return Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);
}

function getTransporter() {
  if (!isSmtpConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      requireTLS: !env.SMTP_SECURE,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

function formatINR(num) {
  return `₹${Math.round(Number(num) || 0).toLocaleString('en-IN')}`;
}

export async function dispatchEmail({ user, type, dateKey, subject, bodyText }) {
  const mailer = getTransporter();
  if (!mailer) {
    return ReminderLog.create({
      userId: user._id,
      email: user.email,
      type,
      dateKey,
      subject,
      bodyText,
      status: 'dev_preview',
    });
  }

  try {
    await mailer.sendMail({
      from: env.SMTP_FROM,
      to: user.email,
      subject,
      text: bodyText,
    });
    return ReminderLog.create({
      userId: user._id,
      email: user.email,
      type,
      dateKey,
      subject,
      bodyText,
      status: 'sent',
    });
  } catch (err) {
    return ReminderLog.create({
      userId: user._id,
      email: user.email,
      type,
      dateKey,
      subject,
      bodyText,
      status: 'failed',
      error: err?.message || 'SMTP send failed',
    });
  }
}

export async function sendCompletionEmailIfEligible(user, logEntry) {
  const settings = user.reminderSettings || {};
  if (!settings.enabled || !settings.sendCompletionConfirmation) return null;

  const deadline = settings.deadlineTimeIST || '22:00';
  if (!isOnOrBeforeDeadlineIST(deadline)) return null;

  const dateKey = logEntry.dateKey || getISTDateKey();
  const alreadySent = await ReminderLog.findOne({
    userId: user._id,
    type: 'completion_before_10pm',
    dateKey,
  }).lean();
  if (alreadySent) return null;

  const subject = `MoneyTrack: Today's saving of ${formatINR(logEntry.amount)} logged before 10 PM IST!`;
  const bodyText = [
    `Hi ${user.name || 'Saver'},`,
    '',
    `Great job! You completed today's saving of ${formatINR(logEntry.amount)} in "${logEntry.planTitle}" on or before 10:00 PM IST (${dateKey}).`,
    'Your daily streak is safe. Keep going!',
    '',
    '— MoneyTrack Savings',
  ].join('\n');

  return dispatchEmail({
    user,
    type: 'completion_before_10pm',
    dateKey,
    subject,
    bodyText,
  });
}

export async function checkAndSendPendingReminderForUser(user, dateKey = getISTDateKey()) {
  const todayCount = await SavingLog.countDocuments({ userId: user._id, dateKey });
  if (todayCount > 0) {
    return { sent: false, reason: 'already_saved_today' };
  }

  const existing = await ReminderLog.findOne({
    userId: user._id,
    type: 'pending_reminder',
    dateKey,
  }).lean();
  if (existing) {
    return { sent: false, reason: 'already_reminded_today', log: existing };
  }

  const subject = `MoneyTrack Reminder: Save before 10:00 PM IST today (${dateKey})`;
  const bodyText = [
    `Hi ${user.name || 'Saver'},`,
    '',
    `You haven't logged a saving yet for ${dateKey}.`,
    'Complete at least one milestone on or before 10:00 PM IST to keep your daily saving streak alive!',
    '',
    `Open MoneyTrack: ${env.CORS_ORIGINS?.[0] || 'http://localhost:5173'}`,
    '',
    '— MoneyTrack Savings',
  ].join('\n');

  const log = await dispatchEmail({
    user,
    type: 'pending_reminder',
    dateKey,
    subject,
    bodyText,
  });

  return { sent: true, log };
}

export async function sendTestReminderEmail(user) {
  const dateKey = getISTDateKey();
  const nowHHMM = getISTTimeHHMM();
  const subject = `MoneyTrack Test Notification (${dateKey} · ${nowHHMM} IST)`;
  const bodyText = [
    `Hi ${user.name || 'Saver'},`,
    '',
    'This is a test email from MoneyTrack Savings.',
    `Your daily reminder is scheduled at ${user.reminderSettings?.reminderTimeIST || '21:00'} IST (deadline 10:00 PM IST).`,
    `Mode: ${isSmtpConfigured() ? 'Live SMTP' : 'Dev Preview (SMTP_HOST not set)'}.`,
    '',
    '— MoneyTrack Savings',
  ].join('\n');

  return dispatchEmail({
    user,
    type: 'test_email',
    dateKey,
    subject,
    bodyText,
  });
}

export async function runScheduledReminderTick(now = new Date()) {
  const currentHHMM = getISTTimeHHMM(now);
  const dateKey = getISTDateKey(now);

  const users = await User.find({
    profileCompleted: true,
    'reminderSettings.enabled': true,
    'reminderSettings.reminderTimeIST': currentHHMM,
  });

  let sentCount = 0;
  for (const user of users) {
    const result = await checkAndSendPendingReminderForUser(user, dateKey);
    if (result.sent) sentCount++;
  }
  return { currentHHMM, dateKey, checkedUsers: users.length, sentCount };
}

let cronTask = null;
export function startReminderScheduler() {
  if (cronTask) return cronTask;
  cronTask = cron.schedule(
    '* * * * *',
    () => {
      runScheduledReminderTick().catch((err) => {
        console.error('[ReminderCron] tick error:', err.message);
      });
    },
    { timezone: 'Asia/Kolkata' }
  );
  return cronTask;
}
