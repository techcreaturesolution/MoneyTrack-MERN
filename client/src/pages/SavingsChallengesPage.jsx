import { Link } from 'react-router-dom';
import { ArrowRight, Dices, Heart, PiggyBank, Target } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import {
  formatRupees,
  getAllChallengeComparisons,
  getLakh2Breakdown,
} from '../lib/challengeData';

const PLAN_DETAILS = {
  daily_10: {
    frequency: 'Daily (30 / 90 / 180 / 365 days)',
    guideTo: '/daily-savings-challenge/',
    guideLabel: 'Daily guide',
  },
  daily_20: {
    frequency: 'Daily (30 / 90 / 180 / 365 days)',
    guideTo: '/daily-savings-challenge/',
    guideLabel: 'Daily guide',
  },
  random_mul: {
    frequency: 'Roll A × B tiles (30 / 90 / 180 / 365 days)',
    guideTo: '/savings-goal-tracker/',
    guideLabel: 'Tracker features',
  },
  lakh_1: {
    frequency: 'Balanced tiles (30 / 90 / 180 / 365 days)',
    guideTo: '/savings-goal-tracker/',
    guideLabel: 'How grids track',
  },
  lakh_2: {
    frequency: 'Balanced tiles (30 / 90 / 180 / 365 days)',
    guideTo: '/savings-goal-tracker/',
    guideLabel: 'How grids track',
  },
  range_step: {
    frequency: 'Step-up daily (custom Start, Step & Days)',
    guideTo: '/daily-savings-challenge/',
    guideLabel: 'Daily guide',
  },
  weekly_52: {
    frequency: 'Weekly (52 weeks, normal or reverse)',
    guideTo: '/52-week-savings-challenge/',
    guideLabel: '52-Week table',
  },
  no_spend: {
    frequency: 'Anytime you skip an impulse spend',
    guideTo: '/how-it-works/',
    guideLabel: 'How it works',
  },
};

const FAQS = [
  {
    q: 'Can I use more than one savings challenge at the same time?',
    a: 'Yes. All 8 solo plans and 8 couple plans are ready in your account, and your progress is saved separately for each plan.',
  },
  {
    q: 'Which plans allow switching between 30, 90, 180, and 365 days?',
    a: 'In the dashboard, you can switch between 30, 90, 180, and 365 days on Daily ₹10, Daily ₹20, Random × Random, ₹1 Lakh, ₹2 Lakh, and Couple ₹5 Lakh Dream Fund.',
  },
  {
    q: 'How does the No-Spend Day Jar work?',
    a: 'Whenever you skip an impulse buy, tap a quick chip (₹50, ₹100, ₹250, or ₹500) or type your own category and amount to add it toward the ₹25,000 jar target.',
  },
];

export default function SavingsChallengesPage({ hasSession = false }) {
  const { soloRows, coupleRows } = getAllChallengeComparisons();
  const lakh2 = getLakh2Breakdown();

  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        All built-in plans
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        Explore Savings Challenges
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
        Compare every built-in solo and couple savings challenge on MoneySaving4U by schedule,
        duration, and total target—from ₹10/day habits to ₹1 Lakh, ₹2 Lakh, and ₹5 Lakh goal
        grids.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to={hasSession ? '/dashboard/' : '/login/'}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
        >
          {hasSession ? 'Go to dashboard' : 'Start a Challenge'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/savings-goal-tracker/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
        >
          Build a Custom Goal
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* Solo Plans Comparison Table */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12">
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
          Solo savings challenges (default configurations)
        </h2>
        <p className="text-sm text-slate-600 mb-6">
          Totals below are calculated directly from the app&apos;s plan generator for each
          plan&apos;s default settings.
        </p>

        <div className="overflow-x-auto bg-white rounded-2xl border border-[#e5e2d9] shadow-xs">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#162032] text-white">
              <tr>
                <th className="px-4 py-3 font-extrabold">Challenge</th>
                <th className="px-4 py-3 font-extrabold">Saving Pattern &amp; UI Durations</th>
                <th className="px-4 py-3 font-extrabold">Default Length</th>
                <th className="px-4 py-3 font-extrabold">Default Target / Total</th>
                <th className="px-4 py-3 font-extrabold">Guide</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e2d9]">
              {soloRows.map((row) => {
                const meta = PLAN_DETAILS[row.planType] || {};
                return (
                  <tr key={row.planKey} className="hover:bg-[#f8f7f3]">
                    <td className="px-4 py-3 font-extrabold text-[#162032]">{row.title}</td>
                    <td className="px-4 py-3 text-slate-600">{meta.frequency}</td>
                    <td className="px-4 py-3 font-semibold">
                      {row.planType === 'weekly_52'
                        ? '52 weeks'
                        : row.planType === 'no_spend'
                          ? 'Open jar'
                          : `${row.defaultDays} milestones`}
                    </td>
                    <td className="px-4 py-3 font-extrabold text-emerald-700">
                      {row.planType === 'random_mul'
                        ? `${formatRupees(row.total)} (default 1–10 × 1–10 seed)`
                        : formatRupees(row.total)}
                    </td>
                    <td className="px-4 py-3">
                      {meta.guideTo && (
                        <Link
                          to={meta.guideTo}
                          className="font-bold text-amber-700 hover:underline whitespace-nowrap"
                        >
                          {meta.guideLabel} →
                        </Link>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Target Grids, Random x Random & No-Spend Jar */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
              Target Grids, Random × Random &amp; No-Spend Jar
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              Beyond fixed daily and weekly plans, MoneySaving4U includes balanced rupee-target
              sheets, a multiplication dice grid, and an impulse-skipping jar.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-3">
              <Target className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">₹1 Lakh &amp; ₹2 Lakh Target Grids</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Pick ₹1,00,000 or ₹2,00,000 over 30, 90, 180, or 365 days. Tiles mix smaller and
                larger rupee amounts that add up to the exact target. The 365-day ₹2 Lakh plan uses{' '}
                {lakh2.days} shuffled tiles totaling {formatRupees(lakh2.total)}:
              </p>
              <ul className="text-xs text-slate-700 space-y-1">
                {lakh2.tiers.map((tier) => (
                  <li key={tier.amount} className="flex justify-between">
                    <span>
                      {tier.count} tiles × {formatRupees(tier.amount)}
                    </span>
                    <span className="font-bold">{formatRupees(tier.subtotal)}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-3">
              <Dices className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">Random × Random Saving</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Starts with 100 tiles using factors from 1–10 × 1–10 (and supports 30, 90, 180, or
                365 days). You can customize Min/Max A and B (from 1 to 100), tap{' '}
                <strong>Roll Random × Random</strong> to pick an open tile, or regenerate the grid.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-3">
              <PiggyBank className="w-5 h-5 text-emerald-600" />
              <h3 className="text-base font-extrabold">No-Spend Day Jar (₹25,000 target)</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Record money saved whenever you skip an impulse expense. Tap quick-save chips for
                Skipped Tea/Coffee (₹50), Outside Snacks (₹100), Cooked at Home (₹250), or Impulse
                Buy (₹500), or log any custom category and amount.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Couple Plans */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-700 mb-1">
            <Heart className="w-4 h-4" />
            Shared Savings
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            8 Built-in Couple Saving Plans
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl">
            In the Couple Plans tab, every tile can be attributed to Partner 1, Partner 2, or Both
            (50/50 split), including an exclusive ₹5 Lakh Dream Fund preset.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {coupleRows.map((c) => (
            <div
              key={c.planKey}
              className="bg-white rounded-2xl border border-rose-200 p-4 space-y-1 shadow-xs"
            >
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-600">
                Priority #{c.priority}
              </span>
              <h3 className="text-sm font-extrabold text-[#162032]">{c.title}</h3>
              <p className="text-xs font-bold text-emerald-700">
                {formatRupees(c.total)} · {c.defaultDays}{' '}
                {c.planType === 'weekly_52' ? 'weeks' : 'milestones'}
              </p>
            </div>
          ))}
        </div>

        {/* Cross Links & FAQs */}
        <div className="pt-4">
          <h2 className="text-2xl font-black tracking-tight mb-5">Challenge questions</h2>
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
