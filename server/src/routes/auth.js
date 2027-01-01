import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import { z } from 'zod';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { ensureUserDefaultPlans } from '../services/planSeedService.js';

const router = express.Router();
const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

const GMAIL_REGEX = /^[^@\s]+@(gmail\.com|googlemail\.com)$/i;

function serializeUser(user) {
  return {
    id: String(user._id),
    email: user.email,
    name: user.name,
    mobile: user.mobile,
    avatar: user.avatar,
    profileCompleted: Boolean(user.profileCompleted),
    language: user.language || 'hinglish',
    reminderSettings: user.reminderSettings || {
      enabled: true,
      reminderTimeIST: '21:00',
      deadlineTimeIST: '22:00',
      sendCompletionConfirmation: true,
    },
    coupleProfile: {
      partner1Name: user.coupleProfile?.partner1Name || user.name || 'Partner 1',
      partner2Name: user.coupleProfile?.partner2Name || 'Partner 2',
      partnerEmail: user.coupleProfile?.partnerEmail || '',
    },
    createdAt: user.createdAt,
  };
}

function normalizeMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits;
}

router.get('/config', (req, res) => {
  res.json({
    googleClientId: env.GOOGLE_CLIENT_ID || null,
    devAuthEnabled: env.ENABLE_DEV_AUTH,
    smtpConfigured: Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS),
  });
});

/**
 * Live Google OAuth (Gmail-only) sign-in using Google Identity Services ID token.
 */
router.post('/google', async (req, res, next) => {
  try {
    const schema = z.object({ credential: z.string().min(10) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Valid Google credential token is required.' });
    }
    if (!googleClient || !env.GOOGLE_CLIENT_ID) {
      return res.status(503).json({
        error: 'Google OAuth is not configured on this server. Set GOOGLE_CLIENT_ID or use Dev Gmail Login.',
      });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: parsed.data.credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    const email = String(payload?.email || '').toLowerCase().trim();

    if (!payload?.email_verified || !GMAIL_REGEX.test(email)) {
      return res.status(403).json({
        error: 'Only verified Gmail accounts (@gmail.com) are allowed to sign in.',
      });
    }

    let user = await User.findOne({ email });
    const isNewUser = !user;
    if (!user) {
      user = await User.create({
        email,
        googleId: payload.sub || '',
        avatar: payload.picture || '',
        name: payload.name || '',
        mobile: '',
        profileCompleted: false,
      });
    } else {
      if (!user.googleId && payload.sub) user.googleId = payload.sub;
      if (!user.avatar && payload.picture) user.avatar = payload.picture;
      if (!user.name && payload.name) user.name = payload.name;
      await user.save();
    }

    await ensureUserDefaultPlans(user._id);
    const token = signToken(user);
    res.json({ token, user: serializeUser(user), isNewUser });
  } catch (err) {
    next(err);
  }
});

/**
 * Key-gated Dev/Demo Gmail login fallback when GOOGLE_CLIENT_ID is not configured.
 * Strictly enforces @gmail.com email addresses (no mobile login).
 */
router.post('/dev-gmail', async (req, res, next) => {
  try {
    if (!env.ENABLE_DEV_AUTH) {
      return res.status(403).json({
        error: 'Dev Gmail login is disabled. Please sign in with Google.',
      });
    }

    const schema = z.object({
      email: z.string().email().trim().toLowerCase(),
      name: z.string().trim().max(80).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please enter a valid Gmail address.' });
    }

    const { email, name } = parsed.data;
    if (!GMAIL_REGEX.test(email)) {
      return res.status(400).json({
        error: 'Only Gmail accounts (@gmail.com) are allowed. Mobile login is disabled.',
      });
    }

    let user = await User.findOne({ email });
    if (user && user.googleId) {
      return res.status(403).json({
        error: 'This account is protected by Google OAuth. Please sign in with Google.',
      });
    }
    const isNewUser = !user;
    if (!user) {
      const defaultName =
        name ||
        email
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());
      user = await User.create({
        email,
        name: defaultName,
        mobile: '',
        profileCompleted: false,
      });
    }

    await ensureUserDefaultPlans(user._id);
    const token = signToken(user);
    res.json({ token, user: serializeUser(user), isNewUser });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});

/**
 * Full profile completion & update: Email (from Gmail, read-only), Name, and Mobile No.
 */
router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
      mobile: z.string().trim().min(10, 'Enter a valid 10-digit mobile number'),
      language: z.enum(['hinglish', 'en', 'hi']).optional(),
      reminderSettings: z
        .object({
          enabled: z.boolean().optional(),
          reminderTimeIST: z
            .string()
            .regex(/^([01]\d|2[0-2]):[0-5]\d$/, 'Reminder time must be HH:mm (up to 22:00 IST)')
            .refine((t) => t <= '22:00', 'Reminder time must be on or before 22:00 (10:00 PM IST)')
            .optional(),
          sendCompletionConfirmation: z.boolean().optional(),
        })
        .optional(),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid profile fields.',
      });
    }

    const cleanMobile = normalizeMobile(parsed.data.mobile);
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({
        error: 'Please enter a valid 10-digit Indian mobile number (starting with 6-9).',
      });
    }

    req.user.name = parsed.data.name;
    req.user.mobile = cleanMobile;
    req.user.profileCompleted = true;

    if (parsed.data.language) {
      req.user.language = parsed.data.language;
    }
    if (parsed.data.reminderSettings) {
      req.user.reminderSettings = {
        ...req.user.reminderSettings?.toObject?.(),
        ...parsed.data.reminderSettings,
        deadlineTimeIST: '22:00',
      };
    }

    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

/**
 * Update couple partner names & optional partner Gmail for Couple Saving Plans.
 */
router.put('/couple-profile', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      partner1Name: z.string().trim().min(1, 'Partner 1 name is required').max(40),
      partner2Name: z.string().trim().min(1, 'Partner 2 name is required').max(40),
      partnerEmail: z
        .string()
        .trim()
        .toLowerCase()
        .optional()
        .default('')
        .refine((v) => !v || GMAIL_REGEX.test(v), 'Partner email must be a valid Gmail address (@gmail.com).'),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid couple profile fields.',
      });
    }

    req.user.coupleProfile = {
      partner1Name: parsed.data.partner1Name,
      partner2Name: parsed.data.partner2Name,
      partnerEmail: parsed.data.partnerEmail || '',
    };
    await req.user.save();
    res.json({ user: serializeUser(req.user) });
  } catch (err) {
    next(err);
  }
});

export default router;
