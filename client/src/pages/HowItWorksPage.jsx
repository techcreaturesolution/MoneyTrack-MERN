import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  Globe,
  Heart,
  History,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';

const ONBOARDING_STEPS = [
  {
    step: 'Step 1',
    title: 'Sign in with Gmail and finish your profile',
    desc: 'Sign in using your Gmail account. First-time users enter their full name and 10-digit mobile number once to unlock the dashboard.',
  },
  {
    step: 'Step 2',
    title: 'Choose Solo Plans, Couple Plans, or a Custom Goal',
    desc: 'Your account starts with 8 solo saving challenges and 8 couple challenges, or you can create a custom rupee goal from ₹500 upwards.',
  },
  {
    step: 'Step 3',
    title: 'Tap milestone tiles and adjust options',
    desc: 'Tap any tile to mark that amount saved, filter tiles by amount, switch duration (30/90/180/365 days on supported plans), or undo a tap anytime.',
  },
  {
    step: 'Step 4',
    title: 'Review streaks, export CSV, and set IST reminders',
    desc: 'Open Past History & Streaks for your 30-day IST heatmap and CSV export, and pick a daily reminder time on or before the 10:00 PM IST deadline.',
  },
];

const FAQS = [
  {
    q: 'Do I need a Gmail address to sign in?',
    a: 'Yes. MoneySaving4U uses Gmail-only login, and completing your name and 10-digit mobile number is required once after first sign-in.',
  },
  {
    q: 'Can I choose what time reminder emails are sent?',
    a: 'Yes. The default reminder time is 9:00 PM IST (21:00), and you can pick any time up to 10:00 PM IST (22:00) or turn reminders off.',
  },
  {
    q: 'What happens if I reset a plan or change its settings?',
    a: 'Any saved progress on that plan is archived into Past History before the active milestone tiles are cleared.',
  },
];

export default function HowItWorksPage({ hasSession = false }) {
  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        Step-by-step guide
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        How It Works
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
        Learn how MoneySaving4U turns a rupee savings target into daily or weekly milestone tiles,
        keeps your streak in IST, and helps you stay on track with optional email reminders.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to={hasSession ? '/dashboard/' : '/login/'}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
        >
          {hasSession ? 'Go to dashboard' : 'Sign in with Gmail'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/savings-challenges/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
        >
          Explore Savings Challenges
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* 4-Step Flow */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-7">
          From sign-in to completed milestones
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ONBOARDING_STEPS.map((item) => (
            <article
              key={item.step}
              className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs space-y-2"
            >
              <span className="inline-block text-[11px] font-black uppercase tracking-wider text-amber-700">
                {item.step}
              </span>
              <h3 className="text-base font-extrabold text-[#162032]">{item.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Core Workspace Tools */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-7">
            What you can do inside the dashboard
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <SlidersHorizontal className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">Customize plan controls</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Switch duration between 30, 90, 180, and 365 days on Daily ₹10, Daily ₹20, Random ×
                Random, and ₹1L/₹2L/₹5L grids. Customize start, step, and days on ₹1 → ₹365, or
                change Week-1 base and reverse order on the 52-Week Escalator.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Heart className="w-5 h-5 text-rose-600" />
              <h3 className="text-base font-extrabold">Save together in Couple Mode</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Set Partner 1 and Partner 2 names and tap who saved each tile (Partner 1, Partner 2,
                or Both 50/50). On ₹1 → ₹365, Daily ₹10, and Daily ₹20, you can toggle 2× Both Save
                so each partner saves the full tile amount.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <BellRing className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">IST email reminders &amp; logs</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Reminders default to 9:00 PM IST and can be set to any time up to 10:00 PM IST.
                If you have not logged a saving that day, a reminder email is sent. If you log a
                saving on or before 10:00 PM IST, an optional completion email confirms your streak.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <History className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-extrabold">Past history &amp; CSV export</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                View all active and archived saving plans, current and longest IST streaks, a
                30-day activity heatmap, monthly totals, and export your ledger as a CSV file.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Globe className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">Hinglish, English &amp; हिन्दी labels</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Switch dashboard labels anytime between Hinglish, English, and हिन्दी from the top
                bar.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Share2 className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-extrabold">Share progress on WhatsApp</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Send a summary of your current solo or couple challenge progress to WhatsApp in one
                tap.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Related Pages + FAQs */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="rounded-2xl bg-white border border-[#e5e2d9] p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 className="w-4 h-4" />
              MoneySaving4U records your saving milestones and does not hold money.
            </div>
            <h2 className="text-lg font-black">Pick the challenge that fits your routine</h2>
          </div>
          <div className="flex flex-wrap gap-2.5 text-xs font-extrabold">
            <Link
              to="/daily-savings-challenge/"
              className="rounded-full bg-[#162032] text-white px-4 py-2 hover:bg-[#1f2d45]"
            >
              Daily Challenges
            </Link>
            <Link
              to="/52-week-savings-challenge/"
              className="rounded-full bg-[#162032] text-white px-4 py-2 hover:bg-[#1f2d45]"
            >
              52-Week Challenge
            </Link>
            <Link
              to="/savings-goal-tracker/"
              className="rounded-full border border-[#162032] text-[#162032] px-4 py-2 hover:bg-slate-100"
            >
              Savings Goal Tracker
            </Link>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-black tracking-tight mb-5">Common questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {FAQS.map((item) => (
              <article
                key={item.q}
                className="bg-white rounded-2xl border border-[#e5e2d9] p-5 space-y-2"
              >
                <h3 className="text-sm font-extrabold text-[#162032]">{item.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
