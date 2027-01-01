import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CalendarCheck,
  CheckCircle2,
  Flame,
  Heart,
  Sparkles,
  Target,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import { formatRupees, getDailyPresetSummaries, getWeekly52Schedule } from '../lib/challengeData';

const BUILTIN_OVERVIEW = [
  {
    name: 'Daily ₹10 & Daily ₹20',
    badge: 'Daily habit',
    to: '/daily-savings-challenge/',
    linkLabel: 'See daily schedules',
  },
  {
    name: '₹1 to ₹365 Saving',
    badge: 'Step challenge',
    to: '/daily-savings-challenge/',
    linkLabel: 'Explore daily steps',
  },
  {
    name: '52-Week Escalator',
    badge: 'Weekly plan',
    to: '/52-week-savings-challenge/',
    linkLabel: 'See 52-week table',
  },
  {
    name: '₹1 Lakh, ₹2 Lakh & No-Spend Jar',
    badge: 'Target grids & jar',
    to: '/savings-challenges/',
    linkLabel: 'Compare all challenges',
  },
];

const STEPS = [
  {
    title: '1. Sign in with Gmail & set your profile',
    body: 'Sign in with Gmail and fill in your name and 10-digit mobile number once to open your dashboard.',
  },
  {
    title: '2. Pick a challenge or custom goal',
    body: 'Choose from 8 solo plans, 8 couple plans, or create a custom goal from ₹500 upwards.',
  },
  {
    title: '3. Tap tiles as you save',
    body: 'Filter tiles by rupee amount, roll Random × Random, log No-Spend entries, or mark who saved in Couple Mode.',
  },
  {
    title: '4. Follow streaks & IST reminders',
    body: 'Check your 30-day IST heatmap, download CSV history, and pick a daily email reminder time up to 10:00 PM IST.',
  },
];

const HOME_FAQS = [
  {
    q: 'What is MoneySaving4U?',
    a: 'MoneySaving4U is a web-based savings challenge and goal tracker. It turns rupee targets into tappable milestone tiles so you can record each saving step.',
  },
  {
    q: 'Does MoneySaving4U hold my money or connect to my bank?',
    a: 'No. MoneySaving4U only records the savings you log yourself. It does not hold money, move funds, or connect to bank accounts.',
  },
  {
    q: 'Can two people track a shared savings goal?',
    a: 'Yes. Couple Mode includes 8 built-in couple plans plus custom couple goals, letting you mark each tile as Partner 1, Partner 2, or Both (50/50).',
  },
];

export default function HomePage({ hasSession = false }) {
  const daily = getDailyPresetSummaries();
  const weekly = getWeekly52Schedule({ baseAmount: 100, reverse: false });

  const hero = (
    <div className="grid lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-3.5 py-1.5 text-xs font-bold text-amber-300 mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          Personal &amp; Couple Savings Challenge Tracker
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
          Save smarter with MoneySaving4U
        </h1>

        <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-2xl mb-7">
          Break rupee savings goals into simple, tappable milestones. Track Daily ₹10 (
          {formatRupees(daily.daily10ByDuration[3].total)}/year), Daily ₹20 (
          {formatRupees(daily.daily20ByDuration[3].total)}/year), ₹1 to ₹365 (
          {formatRupees(daily.rangeDefault.total)}), 52-Week Escalator (
          {formatRupees(weekly.total)}), ₹1 Lakh &amp; ₹2 Lakh grids, Random × Random, No-Spend Jar,
          Custom Goals, and Couple Plans.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={hasSession ? '/dashboard/' : '/login/'}
            className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
          >
            {hasSession ? 'Go to dashboard' : 'Start a Savings Challenge'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/savings-challenges/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
          >
            Explore All Challenges
          </Link>
        </div>
      </div>

      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            icon: Target,
            title: '8 Solo + 8 Couple Plans',
            desc: 'Plus custom rupee goals from 7 to 3,650 days.',
            to: '/savings-challenges/',
          },
          {
            icon: Heart,
            title: 'Couple Attribution',
            desc: 'Mark Partner 1, Partner 2, Both 50/50 & 2× Both Save.',
            to: '/how-it-works/',
          },
          {
            icon: Flame,
            title: 'IST Streaks & CSV Export',
            desc: '30-day activity heatmap, monthly totals & archived goals.',
            to: '/savings-goal-tracker/',
          },
          {
            icon: BellRing,
            title: 'Custom IST Reminders',
            desc: 'Pick a reminder time (9:00 PM default, up to 10:00 PM IST).',
            to: '/how-it-works/',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              to={item.to}
              className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 p-4 space-y-1.5 transition"
            >
              <Icon className="w-5 h-5 text-amber-400" />
              <h2 className="text-sm font-extrabold text-white">{item.title}</h2>
              <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* Built-in Challenges Overview */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Savings Challenges &amp; Goal Trackers
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 max-w-2xl">
              Pick a ready-made daily, weekly, or rupee-target grid, or build a custom plan that
              fits your budget.
            </p>
          </div>
          <Link
            to="/savings-challenges/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#162032] hover:text-amber-700"
          >
            View all challenges
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BUILTIN_OVERVIEW.map((item) => (
            <article
              key={item.name}
              className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs flex flex-col justify-between gap-3"
            >
              <div>
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 mb-2.5">
                  {item.badge}
                </span>
                <h3 className="text-base font-extrabold text-[#162032]">{item.name}</h3>
              </div>
              <Link
                to={item.to}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-700 hover:text-amber-800"
              >
                {item.linkLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      {/* How It Works Summary */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              How MoneySaving4U Works
            </h2>
            <Link
              to="/how-it-works/"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold text-[#162032] hover:text-amber-700"
            >
              Read full guide
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-extrabold text-[#162032]">{step.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl bg-[#162032] text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                <CalendarCheck className="w-4 h-4" />
                Hinglish, English &amp; हिन्दी UI · Custom Goal Tracker
              </div>
              <p className="text-sm sm:text-base font-extrabold">
                Want to build your own rupee target and track daily progress?
              </p>
            </div>
            <Link
              to="/savings-goal-tracker/"
              className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-5 py-2.5 text-xs sm:text-sm font-extrabold shrink-0 transition"
            >
              Explore Goal Tracker
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Visible FAQs */}
      <section aria-labelledby="faq-heading" className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12">
        <h2 id="faq-heading" className="text-2xl sm:text-3xl font-black tracking-tight mb-6">
          Frequently asked questions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOME_FAQS.map((item) => (
            <article
              key={item.q}
              className="bg-white rounded-2xl border border-[#e5e2d9] p-5 space-y-2"
            >
              <h3 className="text-sm font-extrabold text-[#162032]">{item.q}</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{item.a}</p>
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
