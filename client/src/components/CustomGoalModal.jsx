import { useState } from 'react';
import { X } from 'lucide-react';
import { api, formatINR } from '../lib/api';

const PRESET_DAYS = [30, 90, 180, 365];

export default function CustomGoalModal({ mode = 'solo', onClose, onCreated }) {
  const [cause, setCause] = useState('');
  const [targetAmount, setTargetAmount] = useState(50000);
  const [days, setDays] = useState(365);
  const [months, setMonths] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const avg = Math.round((Number(targetAmount) || 0) / Math.max(1, Number(days) || 1));

  function handleMonthsChange(val) {
    setMonths(val);
    const m = Number(val);
    if (m >= 1 && m <= 120) {
      setDays(Math.round(m * 30));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (Number(targetAmount) < Number(days)) {
      setError(`Target amount (₹${targetAmount}) must be at least ₹1 per day (${days} days).`);
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/plans/custom', {
        cause: cause.trim(),
        targetAmount: Number(targetAmount),
        days: Number(days),
        mode,
      });
      onCreated(data.plan);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not create custom goal.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#162032]/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#e5e2d9] max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-black text-[#162032]">
              {mode === 'couple' ? 'Create Couple Saving Goal' : 'Create Custom Goal'}
            </h3>
            <p className="text-xs text-slate-500">
              {mode === 'couple'
                ? 'Set a shared target for you and your partner with balanced milestones.'
                : 'All milestones balance automatically to hit your exact rupee target.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-red-50 border border-red-200 text-red-700 px-3 py-2 text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#162032] mb-1">
              What are you saving for? (Optional)
            </label>
            <input
              type="text"
              maxLength={50}
              value={cause}
              onChange={(e) => setCause(e.target.value)}
              placeholder={
                mode === 'couple'
                  ? 'e.g. Honeymoon Trip, Home Down Payment, Anniversary Fund'
                  : 'e.g. Emergency Fund, iPhone, Diwali, Bike'
              }
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#162032] mb-1">
              Exact Target Amount (₹)
            </label>
            <input
              type="number"
              min={500}
              max={100000000}
              required
              value={targetAmount}
              onChange={(e) => setTargetAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-bold focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#162032] mb-1.5">Duration</label>
            <div className="grid grid-cols-4 gap-1.5 mb-2.5">
              {PRESET_DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setDays(d);
                    setMonths('');
                  }}
                  className={`rounded-xl py-2 text-xs font-bold border cursor-pointer transition ${
                    Number(days) === d
                      ? 'bg-[#162032] text-white border-[#162032]'
                      : 'bg-slate-50 text-[#162032] border-slate-300 hover:border-amber-500'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Months</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={months}
                  onChange={(e) => handleMonthsChange(e.target.value)}
                  placeholder="e.g. 6"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                  Days (Milestones)
                </label>
                <input
                  type="number"
                  min={7}
                  max={3650}
                  required
                  value={days}
                  onChange={(e) => {
                    setDays(e.target.value);
                    setMonths('');
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
                />
              </div>
            </div>

            <div className="mt-3 rounded-xl bg-[#fff8ea] border border-amber-300 px-3 py-2.5 text-center text-xs font-bold text-[#162032]">
              {days} Milestones · Average {formatINR(avg)}/day
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Creating...' : 'Start Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
