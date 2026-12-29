# MoneyTrack-MERN

MERN stack Milestones Savings Challenge platform with Gmail-only login, full profile completion (Email, Name, Mobile No), 6+ saving plans, MongoDB saving history & streaks, 10:00 PM IST email reminders, and suggestive finance website ad slots.

## Features
- **Gmail-Only Login**: Google OAuth (`GOOGLE_CLIENT_ID`) with a key-gated Dev/Demo Gmail fallback (`@gmail.com` only, no mobile login).
- **Full Profile Gate**: Requires verified Gmail, Full Name, and 10-digit Mobile No.
- **Built-in Saving Plans + Custom Goals**:
  1. Every Day ₹10 Saving (365 days = ₹3,650, switchable durations)
  2. Every Day ₹20 Saving (365 days = ₹7,300, switchable durations)
  3. Random × Random Saving (configurable `Min/Max A × Min/Max B`, daily dice roller, regeneratable grid)
  4. ₹1 Lakh Saving (balanced milestone tiles summing exactly to ₹1,00,000)
  5. ₹2 Lakh Saving (exact 365-tile distribution summing to ₹2,00,000)
  6. Parameterized ₹1 to ₹365 Saving (configurable Start ₹, Step ₹, Total Days — default ₹66,795)
  7. 52-Week Escalator (normal or reverse order)
  8. No-Spend Day Jar (quick-log skipped impulse expenses)
  9. Custom Goals (cause, exact rupee target, custom duration)
- **Past Saving Data & Streaks**: Active + archived plan snapshots, 30-day IST activity heatmap, monthly totals, filterable ledger, and CSV export.
- **10:00 PM IST Email Reminders**: `node-cron` + `nodemailer` (key-gated SMTP with MongoDB dev-preview mail log + "Send Test Email" and "Run 10 PM Check Now").
- **Suggestive Website Ads**: Key-gated Google AdSense (`VITE_ADSENSE_CLIENT`) with curated personal-finance website cards fallback.

## Quick Start
```bash
cp .env.example .env
npm run install:all

# Start backend (requires MongoDB on MONGODB_URI)
npm run dev:server

# Start frontend
npm run dev:client

# Run backend tests
npm test

# Production build
npm run build
```
