import { useState, useEffect } from 'react';
import { Dices, SlidersHorizontal, RefreshCw, PlusCircle, Trash2 } from 'lucide-react';
import { api, formatINR, formatDateTime } from '../lib/api';

const QUICK_NO_SPEND = [
  { category: 'Skipped Tea / Coffee', amount: 50 },
  { category: 'Skipped Outside Snacks', amount: 100 },
  { category: 'Cooked at Home', amount: 250 },
  { category: 'Skipped Impulse Buy', amount: 500 },
];

export default function PlanControlsBar({
  plan,
  onPlanUpdated,
  onNoSpendSaved,
  onToggleTile,
  onToast,
}) {
  const [busy, setBusy] = useState(false);

  // Random × Random state
  const [minA, setMinA] = useState(plan?.params?.minA ?? 1);
  const [maxA, setMaxA] = useState(plan?.params?.maxA ?? 10);
  const [minB, setMinB] = useState(plan?.params?.minB ?? 1);
  const [maxB, setMaxB] = useState(plan?.params?.maxB ?? 10);
  const [rolledBox, setRolledBox] = useState(null);

  // Range Step (1 to 365) state
  const [startAmount, setStartAmount] = useState(plan?.params?.startAmount ?? 1);
  const [step, setStep] = useState(plan?.params?.step ?? 1);
  const [rangeDays, setRangeDays] = useState(plan?.days ?? 365);

  // 52-Week state
  const [baseAmount, setBaseAmount] = useState(plan?.params?.baseAmount ?? 100);
  const [reverse, setReverse] = useState(Boolean(plan?.params?.reverse));

  // No-Spend state
  const [nsCategory, setNsCategory] = useState('');
  const [nsAmount, setNsAmount] = useState('');

  useEffect(() => {
    setMinA(plan?.params?.minA ?? 1);
    setMaxA(plan?.params?.maxA ?? 10);
    setMinB(plan?.params?.minB ?? 1);
    setMaxB(plan?.params?.maxB ?? 10);
    setStartAmount(plan?.params?.startAmount ?? 1);
    setStep(plan?.params?.step ?? 1);
    setRangeDays(plan?.days ?? 365);
    setBaseAmount(plan?.params?.baseAmount ?? 100);
    setReverse(Boolean(plan?.params?.reverse));
    setRolledBox(null);
  }, [plan?.id, plan?.planKey, plan?.days, plan?.params]);

  if (!plan) return null;

  if (plan.planType === 'random_mul') {
    const unchecked = (plan.boxes || []).filter((b) => !plan.checkedMap?.[b.index]);

    function rollRandomBox() {
      if (unchecked.length === 0) {
        onToast('All Random × Random milestones are already completed!');
        return;
      }
      const pick = unchecked[Math.floor(Math.random() * unchecked.length)];
      setRolledBox(pick);
    }

    async function applyRandomConfig(newSeed) {
      setBusy(true);
      try {
        const { data } = await api.patch(`/plans/${plan.id}/config`, {
          params: {
            minA: Number(minA),
            maxA: Number(maxA),
            minB: Number(minB),
            maxB: Number(maxB),
            seed: newSeed || Math.floor(Math.random() * 900000) + 100000,
          },
        });
        onPlanUpdated(data.plan);
        setRolledBox(null);
        onToast('Random × Random sheet updated!');
      } catch (err) {
        onToast(err.response?.data?.error || 'Could not update ranges.', true);
      } finally {
        setBusy(false);
      }
    }

    return (
      <section className="mb-7 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#162032]">
              <Dices className="w-4 h-4 text-amber-600" />
              Roll Today&apos;s Random × Random Saving
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Spin a random uncompleted tile from your multiplication grid and save the product.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={rollRandomBox}
              className="inline-flex items-center gap-2 rounded-full bg-amber-500 hover:bg-amber-600 text-[#162032] font-extrabold px-5 py-2.5 text-xs cursor-pointer transition"
            >
              <Dices className="w-4 h-4" />
              Roll Random × Random
            </button>

            {rolledBox && (
              <div className="flex items-center gap-3 bg-[#fff8ea] border border-amber-300 rounded-xl px-4 py-2">
                <div>
                  <div className="text-[11px] font-bold text-amber-800">
                    Tile #{rolledBox.index + 1} · {rolledBox.expression}
                  </div>
                  <div className="text-lg font-black text-[#162032]">
                    = {formatINR(rolledBox.amount)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onToggleTile(rolledBox.index);
                    setRolledBox(null);
                  }}
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  Save Now ✓
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#162032] mb-3">
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            Customize Random Ranges (A × B)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label htmlFor="rand-min-a" className="block text-[11px] font-bold text-slate-600 mb-1">
                Min A
              </label>
              <input
                id="rand-min-a"
                type="number"
                min={1}
                max={100}
                value={minA}
                onChange={(e) => setMinA(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-bold"
              />
            </div>
            <div>
              <label htmlFor="rand-max-a" className="block text-[11px] font-bold text-slate-600 mb-1">
                Max A
              </label>
              <input
                id="rand-max-a"
                type="number"
                min={1}
                max={100}
                value={maxA}
                onChange={(e) => setMaxA(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-bold"
              />
            </div>
            <div>
              <label htmlFor="rand-min-b" className="block text-[11px] font-bold text-slate-600 mb-1">
                Min B
              </label>
              <input
                id="rand-min-b"
                type="number"
                min={1}
                max={100}
                value={minB}
                onChange={(e) => setMinB(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-bold"
              />
            </div>
            <div>
              <label htmlFor="rand-max-b" className="block text-[11px] font-bold text-slate-600 mb-1">
                Max B
              </label>
              <input
                id="rand-max-b"
                type="number"
                min={1}
                max={100}
                value={maxB}
                onChange={(e) => setMaxB(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-bold"
              />
            </div>
          </div>
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              disabled={busy}
              onClick={() => applyRandomConfig()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-4 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Apply &amp; Regenerate Grid
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (plan.planType === 'range_step') {
    const n = Math.max(7, Math.min(3650, Number(rangeDays) || 365));
    const a = Math.max(1, Number(startAmount) || 1);
    const d = Math.max(1, Number(step) || 1);
    const mult = plan.params?.bothSave ? 2 : 1;
    const lastVal = (a + (n - 1) * d) * mult;
    const previewSum = Math.round((n / 2) * (2 * a + (n - 1) * d)) * mult;

    async function applyRangeParams(e) {
      e.preventDefault();
      setBusy(true);
      try {
        const { data } = await api.patch(`/plans/${plan.id}/config`, {
          days: n,
          params: { startAmount: a, step: d },
        });
        onPlanUpdated(data.plan);
        onToast('1-to-365 parameters updated!');
      } catch (err) {
        onToast(err.response?.data?.error || 'Could not update parameters.', true);
      } finally {
        setBusy(false);
      }
    }

    return (
      <section className="mb-7 bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
        <form onSubmit={applyRangeParams} className="flex flex-wrap items-end gap-3.5">
          <div className="flex items-center gap-2 text-sm font-extrabold text-[#162032] w-full">
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            Parameterized ₹1 to ₹365 Saving Controls
          </div>
          <div className="w-28">
            <label htmlFor="range-start" className="block text-[11px] font-bold text-slate-600 mb-1">
              Start ₹
            </label>
            <input
              id="range-start"
              type="number"
              min={1}
              max={10000}
              value={startAmount}
              onChange={(e) => setStartAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div className="w-28">
            <label htmlFor="range-step" className="block text-[11px] font-bold text-slate-600 mb-1">
              Step ₹
            </label>
            <input
              id="range-step"
              type="number"
              min={1}
              max={10000}
              value={step}
              onChange={(e) => setStep(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div className="w-32">
            <label htmlFor="range-days" className="block text-[11px] font-bold text-slate-600 mb-1">
              Total Days
            </label>
            <input
              id="range-days"
              type="number"
              min={7}
              max={3650}
              value={rangeDays}
              onChange={(e) => setRangeDays(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
            />
          </div>
          <div className="flex-1 min-w-[200px] rounded-xl bg-[#fff8ea] border border-amber-300 px-3.5 py-2 text-xs font-bold text-[#162032]">
            Range: {formatINR(a * mult)} → {formatINR(lastVal)} · Total: {formatINR(previewSum)}
            {mult === 2 ? ' (2× Both Save)' : ''}
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-4 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            Update Parameters
          </button>
        </form>
      </section>
    );
  }

  if (plan.planType === 'weekly_52') {
    async function applyWeeklyParams(nextBase, nextRev) {
      setBusy(true);
      try {
        const { data } = await api.patch(`/plans/${plan.id}/config`, {
          days: 52,
          params: { baseAmount: Number(nextBase), reverse: Boolean(nextRev) },
        });
        onPlanUpdated(data.plan);
        onToast('52-Week Escalator updated!');
      } catch (err) {
        onToast(err.response?.data?.error || 'Could not update 52-week plan.', true);
      } finally {
        setBusy(false);
      }
    }

    return (
      <section className="mb-7 bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs flex flex-wrap items-end gap-4">
        <div className="w-36">
          <label htmlFor="weekly-base" className="block text-[11px] font-bold text-slate-600 mb-1">
            Week 1 Base (₹)
          </label>
          <input
            id="weekly-base"
            type="number"
            min={10}
            max={10000}
            step={10}
            value={baseAmount}
            onChange={(e) => setBaseAmount(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
          />
        </div>
        <label
          htmlFor="weekly-reverse"
          className="inline-flex items-center gap-2 text-xs font-bold text-[#162032] py-2 cursor-pointer"
        >
          <input
            id="weekly-reverse"
            type="checkbox"
            checked={reverse}
            onChange={(e) => setReverse(e.target.checked)}
            className="w-4 h-4 accent-[#162032]"
          />
          Reverse Order (High → Low)
        </label>
        <button
          type="button"
          disabled={busy}
          onClick={() => applyWeeklyParams(baseAmount, reverse)}
          className="rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-4 py-2.5 text-xs font-bold cursor-pointer"
        >
          Apply 52-Week Plan
        </button>
      </section>
    );
  }

  if (plan.planType === 'no_spend') {
    async function addNoSpend(category, amount) {
      if (!category || !amount || Number(amount) < 1) return;
      setBusy(true);
      try {
        const { data } = await api.post(`/plans/${plan.id}/no-spend`, {
          category,
          amount: Number(amount),
        });
        if (onNoSpendSaved) {
          onNoSpendSaved(plan, data.plan);
        } else {
          onPlanUpdated(data.plan);
        }
        setNsCategory('');
        setNsAmount('');
        onToast(`Saved ${formatINR(amount)} to No-Spend Jar!`);
      } catch (err) {
        onToast(err.response?.data?.error || 'Could not log entry.', true);
      } finally {
        setBusy(false);
      }
    }

    async function deleteNoSpend(entryId) {
      setBusy(true);
      try {
        const { data } = await api.delete(`/plans/${plan.id}/no-spend/${entryId}`);
        onPlanUpdated(data.plan);
        onToast('Entry removed.');
      } catch {
        onToast('Could not remove entry.', true);
      } finally {
        setBusy(false);
      }
    }

    return (
      <section className="mb-7 space-y-5">
        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <h2 className="text-lg font-extrabold text-[#162032] mb-1">
            No-Spend Day Jar — Quick Save
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Skipped an impulse purchase today? Tap a chip or log a custom saved amount.
          </p>
          <div className="flex flex-wrap gap-2 mb-4">
            {QUICK_NO_SPEND.map((item) => (
              <button
                key={item.category}
                type="button"
                disabled={busy}
                onClick={() => addNoSpend(item.category, item.amount)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#fff8ea] hover:bg-amber-100 border border-amber-300 px-4 py-2 text-xs font-bold text-[#162032] cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5 text-amber-600" />
                {item.category} · {formatINR(item.amount)}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              addNoSpend(nsCategory.trim(), nsAmount);
            }}
            className="flex flex-wrap gap-2.5"
          >
            <label htmlFor="nospend-category" className="sr-only">
              Skipped impulse spend category
            </label>
            <input
              id="nospend-category"
              type="text"
              required
              value={nsCategory}
              onChange={(e) => setNsCategory(e.target.value)}
              placeholder="What impulse spend did you skip?"
              className="flex-1 min-w-[200px] rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
            />
            <label htmlFor="nospend-amount" className="sr-only">
              Saved amount in rupees
            </label>
            <input
              id="nospend-amount"
              type="number"
              required
              min={1}
              value={nsAmount}
              onChange={(e) => setNsAmount(e.target.value)}
              placeholder="Amount ₹"
              className="w-32 rounded-xl border border-slate-300 px-3.5 py-2 text-sm font-bold"
            />
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#15803d] hover:bg-emerald-800 text-white px-5 py-2 text-xs font-bold cursor-pointer"
            >
              Add to Jar
            </button>
          </form>
        </div>

        <div className="bg-white rounded-2xl border border-[#e5e2d9] p-5 shadow-xs">
          <h3 className="text-sm font-extrabold text-[#162032] mb-3">
            No-Spend Jar Entries ({plan.noSpendEntries?.length || 0})
          </h3>
          {!plan.noSpendEntries?.length ? (
            <p className="text-xs text-slate-500">No entries yet. Tap any quick-save button above.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[...plan.noSpendEntries].reverse().map((entry) => (
                <div
                  key={entry._id}
                  className="rounded-xl border border-[#e5e2d9] bg-[#f8f7f3] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-sm font-extrabold text-emerald-700">
                      {formatINR(entry.amount)}
                    </div>
                    <div className="text-xs font-bold text-[#162032]">{entry.category}</div>
                    <div className="text-[10px] text-slate-500">
                      {formatDateTime(entry.timestamp)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteNoSpend(entry._id)}
                    className="p-1.5 rounded-lg hover:bg-red-100 text-slate-600 hover:text-red-700 cursor-pointer"
                    title="Remove entry"
                    aria-label={`Remove ${entry.category} entry`}
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  return null;
}
