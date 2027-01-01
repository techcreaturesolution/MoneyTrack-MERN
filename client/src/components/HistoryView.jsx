import { useEffect, useState } from 'react';
import { Flame, Trophy, Calendar, Download, Archive, TrendingUp } from 'lucide-react';
import { api, formatINR, formatDateTime } from '../lib/api';

export default function HistoryView({ plans = [] }) {
  const [history, setHistory] = useState(null);
  const [logs, setLogs] = useState([]);
  const [planFilter, setPlanFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const PAGE_SIZE = 50;

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/history', {
        params: { ...(planFilter ? { planKey: planFilter } : {}), limit: PAGE_SIZE, offset: 0 },
      })
      .then((res) => {
        if (active) {
          setHistory(res.data);
          setLogs(res.data.recentLogs || []);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [planFilter]);

  async function loadMoreLogs() {
    if (!history?.pagination?.hasMore || loadingMore) return;
    setLoadingMore(true);
    try {
      const res = await api.get('/history', {
        params: {
          ...(planFilter ? { planKey: planFilter } : {}),
          limit: PAGE_SIZE,
          offset: logs.length,
        },
      });
      setHistory(res.data);
      setLogs((prev) => [...prev, ...(res.data.recentLogs || [])]);
    } finally {
      setLoadingMore(false);
    }
  }

  async function exportCsv() {
    try {
      const res = await api.get('/history/export', {
        params: planFilter ? { planKey: planFilter } : {},
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `moneysaving4u-savings-history.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      // ignore export error
    }
  }

  if (loading && !history) {
    return (
      <div className="py-12 text-center text-sm font-semibold text-slate-500">
        Loading past saving data...
      </div>
    );
  }

  const s = history?.summary || {};
  const maxMonth = Math.max(1, ...(history?.monthlyBreakdown || []).map((m) => m.amount));

  return (
    <div className="space-y-6">
      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-600" />
            All-Time Saved
          </div>
          <div className="text-2xl font-black text-[#162032] mt-1">
            {formatINR(s.totalSavedAllTime)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Active: {formatINR(s.activeSaved)} · Archived: {formatINR(s.archivedSaved)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500" />
            Current Streak
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1">
            {s.currentStreak || 0} days
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Longest streak: {s.longestStreak || 0} days
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-blue-600" />
            Saved Today (IST)
          </div>
          <div className="text-2xl font-black text-emerald-700 mt-1">
            {formatINR(s.todaySaved)}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {s.savedTodayOnOrBefore10PM
              ? 'Logged on/before 10 PM IST ✓'
              : s.todaySaved > 0
                ? 'Logged after 10 PM IST'
                : 'No saving logged yet today'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-4 shadow-xs">
          <div className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
            <Trophy className="w-4 h-4 text-purple-600" />
            Total Saving Days
          </div>
          <div className="text-2xl font-black text-[#162032] mt-1">{s.totalSavingDays || 0}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">{s.totalLogs || 0} milestone entries</div>
        </div>
      </div>

      {/* 30-Day Activity Strip + Monthly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#162032] mb-3">Last 30 Days Activity (IST)</h3>
          <div className="grid grid-cols-10 gap-1.5">
            {(history?.dailyHeatmap || []).map((day) => {
              const bg =
                day.amount === 0
                  ? 'bg-[#f4f3ef] border-[#e5e2d9] text-slate-600'
                  : day.amount >= 500
                    ? 'bg-[#15803d] border-[#166534] text-white'
                    : 'bg-emerald-200 border-emerald-300 text-emerald-950';
              return (
                <div
                  key={day.dateKey}
                  title={`${day.dateKey}: ${formatINR(day.amount)} (${day.count} entries)`}
                  className={`rounded-lg border py-2 text-center text-[10px] font-bold ${bg}`}
                >
                  {day.dateKey.slice(8)}
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#162032] mb-3">Monthly Savings (Last 6 Months)</h3>
          {!history?.monthlyBreakdown?.length ? (
            <p className="text-xs text-slate-500">Start saving milestones to see monthly totals.</p>
          ) : (
            <div className="space-y-2.5">
              {history.monthlyBreakdown.map((m) => (
                <div key={m.month} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{m.month}</span>
                    <span className="text-emerald-700">{formatINR(m.amount)}</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500"
                      style={{ width: `${Math.max(6, (m.amount / maxMonth) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Archived Past Plans */}
      {history?.archivedPlans?.length > 0 && (
        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#162032] mb-3 flex items-center gap-2">
            <Archive className="w-4 h-4 text-amber-600" />
            Archived &amp; Past Completed Plans
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3">Plan</th>
                  <th className="py-2 pr-3">Saved</th>
                  <th className="py-2 pr-3">Target</th>
                  <th className="py-2 pr-3">Milestones</th>
                  <th className="py-2 pr-3">Status</th>
                  <th className="py-2">Archived On</th>
                </tr>
              </thead>
              <tbody>
                {history.archivedPlans.map((a) => (
                  <tr key={a._id} className="border-b border-slate-100">
                    <td className="py-2.5 pr-3 font-bold text-[#162032]">{a.title}</td>
                    <td className="py-2.5 pr-3 font-extrabold text-emerald-700">
                      {formatINR(a.savedAmount)}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-600">{formatINR(a.targetAmount)}</td>
                    <td className="py-2.5 pr-3 text-slate-600">
                      {a.completedCount} / {a.days}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 capitalize">
                        {a.reason}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-500">{formatDateTime(a.archivedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Past Saving Ledger */}
      <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-sm font-extrabold text-[#162032]">Past Saving Ledger</h3>
          <div className="flex items-center gap-2">
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value)}
              aria-label="Filter history by saving plan"
              className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold bg-white"
            >
              <option value="">All Saving Plans</option>
              {plans.map((p) => (
                <option key={p.id} value={p.planKey}>
                  {p.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#162032] text-white px-3.5 py-1.5 text-xs font-bold cursor-pointer hover:bg-[#1f2d45]"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          </div>
        </div>

        {!logs.length ? (
          <p className="text-xs text-slate-500">No saved entries recorded yet.</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-3">Date (IST)</th>
                    <th className="py-2 pr-3">Plan</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Detail</th>
                    <th className="py-2">10 PM Status</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((l) => (
                    <tr key={l._id} className="border-b border-slate-100">
                      <td className="py-2.5 pr-3 font-semibold text-slate-600">{l.dateKey}</td>
                      <td className="py-2.5 pr-3 font-bold text-[#162032]">
                        {l.planTitle}
                        {l.mode === 'couple' && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                            Couple
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pr-3 font-extrabold text-emerald-700">
                        {formatINR(l.amount)}
                      </td>
                      <td className="py-2.5 pr-3 text-slate-500">
                        {l.expression || (l.tileIndex >= 0 ? `Tile #${l.tileIndex + 1}` : 'Jar Entry')}
                        {l.mode === 'couple' && l.savedBy && l.savedBy !== 'self' && (
                          <span className="ml-1 text-[10px] font-bold text-indigo-600">
                            · {l.savedBy === 'both' ? 'Both 50/50' : l.savedBy === 'partner1' ? 'Partner 1' : 'Partner 2'}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            l.savedOnOrBefore10PM
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {l.savedOnOrBefore10PM ? 'Before 10 PM ✓' : 'After 10 PM'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {history?.pagination?.hasMore && (
              <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing {logs.length} of {history.pagination.totalFilteredLogs} entries
                </span>
                <button
                  type="button"
                  disabled={loadingMore}
                  onClick={loadMoreLogs}
                  className="rounded-xl border border-slate-300 hover:border-amber-500 px-4 py-1.5 font-bold text-[#162032] cursor-pointer disabled:opacity-60"
                >
                  {loadingMore ? 'Loading...' : 'Load More Entries'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
