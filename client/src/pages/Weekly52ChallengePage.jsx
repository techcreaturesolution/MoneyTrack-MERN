import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpDown, Calendar } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import {
  formatRupees,
  getWeekly52BaseComparisons,
  getWeekly52Schedule,
} from '../lib/challengeData';

const FAQS = [
  {
    q: 'Can I start with the largest weekly amount first?',
    a: 'Yes. Check "Reverse Order (High → Low)" in the 52-Week Escalator controls to start at Week 1 = ₹5,200 and step down to Week 52 = ₹100 (for the default ₹100 base). The total stays ₹1,37,800.',
  },
  {
    q: 'What Week-1 base amounts can I choose?',
    a: 'You can enter any Week-1 base from ₹10 to ₹10,000 (in ₹10 steps) in the dashboard. All 52 weeks scale automatically by your chosen base.',
  },
  {
    q: 'Is 2× Both Save available on the 52-Week Escalator?',
    a: 'No. In Couple Mode, you can mark each weekly tile as Partner 1, Partner 2, or Both (50/50 split), while the 2× Both Save toggle is offered on Daily ₹10, Daily ₹20, and ₹1 → ₹365.',
  },
];

export default function Weekly52ChallengePage({ hasSession = false }) {
  const asc = getWeekly52Schedule({ baseAmount: 100, reverse: false });
  const rev = getWeekly52Schedule({ baseAmount: 100, reverse: true });
  const bases = getWeekly52BaseComparisons();

  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        Weekly escalation plan
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        52-Week Savings Challenge
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
        Save once a week for 52 weeks using the 52-Week Escalator. With the default ₹100 Week-1
        base, you save {formatRupees(asc.firstWeekAmount)} in Week 1 up to{' '}
        {formatRupees(asc.lastWeekAmount)} in Week 52 for a total of {formatRupees(asc.total)} (or
        flip to Reverse Order).
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to={hasSession ? '/dashboard/' : '/login/'}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
        >
          {hasSession ? 'Open 52-Week Plan' : 'Start 52-Week Challenge'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/daily-savings-challenge/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
        >
          Compare Daily Challenges
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* Ascending vs Reverse + Base Comparison */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <article className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-2 shadow-xs">
            <Calendar className="w-5 h-5 text-amber-600" />
            <h2 className="text-lg font-black">Standard Order (Low → High)</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Start small in Week 1 ({formatRupees(asc.firstWeekAmount)}) and add{' '}
              {formatRupees(asc.baseAmount)} each week until Week 52 (
              {formatRupees(asc.lastWeekAmount)}). Total across 52 weeks:{' '}
              <strong>{formatRupees(asc.total)}</strong> (average{' '}
              {formatRupees(asc.averagePerWeek)}/week).
            </p>
          </article>

          <article className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-2 shadow-xs">
            <ArrowUpDown className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-black">Reverse Order (High → Low)</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Turn on the <strong>Reverse Order (High → Low)</strong> checkbox in plan controls to
              save {formatRupees(rev.firstWeekAmount)} in Week 1 and step down to{' '}
              {formatRupees(rev.lastWeekAmount)} in Week 52. You reach the exact same{' '}
              <strong>{formatRupees(rev.total)}</strong> total.
            </p>
          </article>
        </div>

        {/* Base Amount Examples */}
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-2">
            Totals by Week-1 Base Amount
          </h2>
          <p className="text-sm text-slate-600 mb-5">
            In the dashboard, you can set any Week-1 base from ₹10 to ₹10,000 (in ₹10 steps).
            Here are four example totals computed from the plan generator:
          </p>
          <div className="overflow-x-auto bg-white rounded-2xl border border-[#e5e2d9] shadow-xs">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#162032] text-white">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Week 1 Base</th>
                  <th className="px-4 py-3 font-extrabold">Week 52 (Ascending)</th>
                  <th className="px-4 py-3 font-extrabold">Average / Week</th>
                  <th className="px-4 py-3 font-extrabold">52-Week Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e2d9]">
                {bases.map((b) => (
                  <tr key={b.baseAmount} className="hover:bg-[#f8f7f3]">
                    <td className="px-4 py-3 font-extrabold">
                      {formatRupees(b.baseAmount)}
                      {b.baseAmount === 100 ? ' (Default)' : ''}
                    </td>
                    <td className="px-4 py-3">{formatRupees(b.lastWeekAsc)}</td>
                    <td className="px-4 py-3">{formatRupees(b.averagePerWeek)}</td>
                    <td className="px-4 py-3 font-extrabold text-emerald-700">
                      {formatRupees(b.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Complete 52-Week Schedule (Default ₹100 base) */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-black tracking-tight mb-2">
            52-Week Schedule (Default ₹100 Base)
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Every week number from W1 to W52 with its ascending and reverse deposit amount, summing
            to {formatRupees(asc.total)}.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {asc.weeks.map((w, idx) => (
              <div
                key={w.label}
                className="rounded-xl bg-[#f8f7f3] border border-[#e5e2d9] p-3 text-center"
              >
                <div className="text-[11px] font-bold text-slate-500">{w.label}</div>
                <div className="text-sm font-black text-[#162032]">{formatRupees(w.amount)}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  Rev: {formatRupees(rev.weeks[idx].amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs & Links */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-5">52-Week questions</h2>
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
            All Savings Challenges
          </Link>
          <Link
            to="/savings-goal-tracker/"
            className="rounded-full border border-[#162032] text-[#162032] px-5 py-2.5 hover:bg-slate-100"
          >
            Custom Goal Tracker
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
