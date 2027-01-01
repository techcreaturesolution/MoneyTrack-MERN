import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, SlidersHorizontal, Users } from 'lucide-react';
import PublicLayout from '../components/PublicLayout';
import { formatRupees, getDailyPresetSummaries } from '../lib/challengeData';

const FAQS = [
  {
    q: 'What is the difference between Daily ₹10/₹20 and ₹1 to ₹365?',
    a: 'Daily ₹10 and Daily ₹20 use the same fixed rupee amount every day, while ₹1 to ₹365 increases each milestone by your chosen step (₹1 by default, from ₹1 on Day 1 to ₹365 on Day 365).',
  },
  {
    q: 'Can I change the length of a daily savings challenge?',
    a: 'Yes. Daily ₹10 and Daily ₹20 let you switch between 30, 90, 180, and 365 days in one click. On ₹1 to ₹365, you can set any duration from 7 to 3,650 days along with custom Start ₹ and Step ₹.',
  },
  {
    q: 'How does 2× Both Save work on daily challenges?',
    a: 'In Couple Mode, turning on 2× Both Save doubles each daily tile so both partners save the full amount together—for example, ₹10+₹10 = ₹20/day on Daily ₹10, or ₹1,33,590 total on 365-day ₹1 to ₹365.',
  },
];

export default function DailyChallengePage({ hasSession = false }) {
  const daily = getDailyPresetSummaries();

  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        Daily habit plans
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        Daily Savings Challenge
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed mb-6">
        Build a daily saving routine with fixed Daily ₹10 and Daily ₹20 plans or the step-up ₹1 to
        ₹365 challenge ({formatRupees(daily.rangeDefault.total)} in 365 days). Switch durations or
        customize daily step sizes anytime in your dashboard.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to={hasSession ? '/dashboard/' : '/login/'}
          className="inline-flex items-center gap-2 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-6 py-3 text-sm font-extrabold transition"
        >
          {hasSession ? 'Open Daily Plans' : 'Start a Daily Challenge'}
          <ArrowRight className="w-4 h-4" />
        </Link>
        <Link
          to="/savings-challenges/"
          className="inline-flex items-center gap-2 rounded-full border border-white/25 hover:border-white/60 text-white px-5 py-3 text-sm font-bold transition"
        >
          Explore Target Grids &amp; No-Spend Jar
        </Link>
      </div>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      {/* Fixed Daily ₹10 and Daily ₹20 across UI Durations */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
            Fixed Daily Challenges (Daily ₹10 &amp; Daily ₹20)
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl">
            Pick 1 Month (30 days), Quarter (90 days), Half Year (180 days), or 1 Year (365 days)
            directly from the duration bar above your tiles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {[
            { title: 'Daily ₹10 Saving', rows: daily.daily10ByDuration },
            { title: 'Daily ₹20 Saving', rows: daily.daily20ByDuration },
          ].map((group) => (
            <div
              key={group.title}
              className="bg-white rounded-2xl border border-[#e5e2d9] overflow-hidden shadow-xs"
            >
              <div className="bg-[#162032] text-white px-5 py-3.5 flex items-center justify-between">
                <h3 className="text-base font-extrabold">{group.title}</h3>
                <CalendarDays className="w-4 h-4 text-amber-400" />
              </div>
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#f8f7f3] text-[#162032]">
                  <tr>
                    <th className="px-4 py-2.5 font-extrabold">Duration</th>
                    <th className="px-4 py-2.5 font-extrabold">Solo Total</th>
                    <th className="px-4 py-2.5 font-extrabold">Couple 2× Both Save</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e2d9]">
                  {group.rows.map((r) => (
                    <tr key={r.days}>
                      <td className="px-4 py-2.5 font-semibold">{r.days} days</td>
                      <td className="px-4 py-2.5 font-extrabold text-emerald-700">
                        {formatRupees(r.total)} ({formatRupees(r.perDay)}/day)
                      </td>
                      <td className="px-4 py-2.5 font-bold text-indigo-700">
                        {formatRupees(r.bothTotal)} ({formatRupees(r.bothPerDay)}/day)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </section>

      {/* Parameterized ₹1 to ₹365 Saving */}
      <section className="bg-white border-y border-[#e5e2d9] py-12">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
              ₹1 to ₹365 Daily Step Challenge
            </h2>
            <p className="text-sm text-slate-600 max-w-3xl">
              Save {formatRupees(daily.rangeDefault.start)} on Day 1, ₹2 on Day 2, and step up to{' '}
              {formatRupees(daily.rangeDefault.end)} on Day {daily.rangeDefault.days}. Tap any box
              in any order as your daily cash allows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-1.5">
              <CalendarDays className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">Default 365-Day Schedule</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Start ₹1, Step ₹1, 365 days ={' '}
                <strong className="text-emerald-700">
                  {formatRupees(daily.rangeDefault.total)}
                </strong>{' '}
                (average {formatRupees(daily.rangeDefault.average)}/day).
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-1.5">
              <SlidersHorizontal className="w-5 h-5 text-amber-600" />
              <h3 className="text-base font-extrabold">Custom Start, Step &amp; Days</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Adjust Start ₹ (1–10,000), Step ₹ (1–10,000), and Days (7–3,650). For example,
                Start ₹5, Step ₹5 for {daily.rangeCustomExample.days} days saves{' '}
                <strong>{formatRupees(daily.rangeCustomExample.total)}</strong>.
              </p>
            </article>

            <article className="rounded-2xl bg-[#f8f7f3] border border-[#e5e2d9] p-5 space-y-1.5">
              <Users className="w-5 h-5 text-rose-600" />
              <h3 className="text-base font-extrabold">Couple 2× Both Save</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Enable 2× Both Save in Couple Mode so each partner saves the day&apos;s amount,
                doubling the 365-day ₹1 → ₹365 total to{' '}
                <strong className="text-indigo-700">{formatRupees(daily.rangeBoth.total)}</strong>.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* FAQs & Internal Links */}
      <section className="max-w-[1180px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        <div>
          <h2 className="text-2xl font-black tracking-tight mb-5">Daily challenge questions</h2>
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
            to="/52-week-savings-challenge/"
            className="rounded-full bg-[#162032] text-white px-5 py-2.5 hover:bg-[#1f2d45]"
          >
            52-Week Savings Challenge
          </Link>
          <Link
            to="/savings-challenges/"
            className="rounded-full border border-[#162032] text-[#162032] px-5 py-2.5 hover:bg-slate-100"
          >
            See ₹1L / ₹2L Grids &amp; All Challenges
          </Link>
        </div>
      </section>
    </PublicLayout>
  );
}
