import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Download,
  Filter,
  Flame,
  Heart,
  PlusCircle,
} from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import { formatRupees, getCustomGoalExamples } from '../lib/challengeData';

const FAQS = [
  {
    q: 'What is the smallest and largest custom goal I can set?',
    a: 'You can enter any rupee target from ₹500 up to ₹10,00,00,000, across 7 to 3,650 days (or enter months from 1 to 120), as long as the target is at least ₹1 per day.',
  },
  {
    q: 'What happens to saved progress when I reset or delete a goal?',
    a: 'If a plan has saved tiles, resetting or deleting it saves a snapshot into Past History & Streaks before clearing or removing the active plan.',
  },
  {
    q: 'Can I export my recorded savings to a spreadsheet?',
    a: 'Yes. In the Past History & Streaks tab, click Export CSV to download moneysaving4u-savings-history.csv with your IST dates, plan names, amounts, and couple attribution.',
  },
];

export default function SavingsGoalTrackerPage({ hasSession = false }) {
  const examples = getCustomGoalExamples();

  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        Custom targets &amp; streaks
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        Savings Goal Tracker
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
        Set your own rupee target, split it into balanced milestone tiles, monitor daily IST
        streaks and monthly totals, and track solo or couple contributions—all in one place.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to={hasSession ? '/dashboard/' : '/login/'}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
        >
          {hasSession ? 'Open Goal Tracker' : 'Create Your First Goal'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/how-it-works/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
        >
          See How It Works
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* Custom Goal Builder + Balanced Examples */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            Build any custom rupee goal
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl">
            In the dashboard, click <strong>+ Custom Goal</strong> (or <strong>+ Couple Goal</strong>
            ), give it an optional name, enter your target amount, and pick 30D, 90D, 180D, 365D, a
            number of months (1–120), or exact days (7–3,650). The generator balances tile amounts
            so they sum exactly to your target.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {examples.map((ex) => (
            <article
              key={ex.label}
              className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs space-y-2"
            >
              <PlusCircle className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">{ex.label}</h3>
              <p className="text-sm font-black text-emerald-700">
                Target: {formatRupees(ex.actualTotal)} in {ex.tileCount} days
              </p>
              <p className="text-xs text-slate-600">
                Average {formatRupees(ex.avgPerDay)}/day · Tile range {formatRupees(ex.minTile)} to{' '}
                {formatRupees(ex.maxTile)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Tracking, Filtering, History & Couple Features */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-7">
            Progress tracking tools included
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Filter className="w-5 h-5 text-amber-600" />
              <h3 className="text-sm font-extrabold">Amount filter &amp; live bar</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                See saved amount, remaining balance, today&apos;s total, and completion percentage.
                Filter matching tiles by rupee amount and undo recent taps.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Flame className="w-5 h-5 text-amber-600" />
              <h3 className="text-sm font-extrabold">IST streaks &amp; heatmap</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Past History &amp; Streaks shows your current and longest IST streak, a 30-day
                activity heatmap, monthly breakdown bars, and archived plans.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Heart className="w-5 h-5 text-rose-600" />
              <h3 className="text-sm font-extrabold">Couple split meter</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                On couple goals, track each partner&apos;s rupee share, solo tile count, and
                shared 50/50 tile count side by side.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-2">
              <Download className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-extrabold">CSV export &amp; note</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Download your saving ledger as CSV anytime. MoneySaving4U records savings you log
                and does not hold money or connect to bank accounts.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQs & Links */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-5">Goal tracker questions</h2>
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

        <div className="flex flex-wrap gap-3 text-xs font-extrabold">
          <Link
            to="/savings-challenges/"
            className="rounded-full bg-[#162032] text-white px-5 py-2.5 hover:bg-[#1f2d45]"
          >
            Explore Built-in Challenges
          </Link>
          <Link
            to="/how-it-works/"
            className="rounded-full border border-[#162032] text-[#162032] px-5 py-2.5 hover:bg-slate-100"
          >
            How It Works
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
