import { useState, useEffect } from 'react';
import { Heart, Users, Pencil, Check, Sparkles } from 'lucide-react';
import { api, formatINR } from '../lib/api';

export default function CouplePartnerBar({
  user,
  plan,
  activeSaver,
  onSelectSaver,
  onCoupleProfileSaved,
  onPlanUpdated,
  onToast,
}) {
  const couple = user?.coupleProfile || {};
  const partner1Name = couple.partner1Name || user?.name || 'Partner 1';
  const partner2Name = couple.partner2Name || 'Partner 2';

  const [editing, setEditing] = useState(false);
  const [p1, setP1] = useState(partner1Name);
  const [p2, setP2] = useState(partner2Name);
  const [pEmail, setPEmail] = useState(couple.partnerEmail || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [togglingMode, setTogglingMode] = useState(false);

  useEffect(() => {
    setP1(couple.partner1Name || user?.name || 'Partner 1');
    setP2(couple.partner2Name || 'Partner 2');
    setPEmail(couple.partnerEmail || '');
  }, [couple.partner1Name, couple.partner2Name, couple.partnerEmail, user?.name]);

  if (!plan || plan.mode !== 'couple') return null;

  const stats = plan.stats || {};
  const p1Saved = stats.partner1Saved || 0;
  const p2Saved = stats.partner2Saved || 0;
  const p1Share = stats.partner1Share ?? 50;
  const p2Share = stats.partner2Share ?? 50;

  const supportsBothSave = ['range_step', 'daily_10', 'daily_20'].includes(plan.planType);
  const bothSave = Boolean(plan.params?.bothSave);

  async function handleSaveNames(e) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const { data } = await api.put('/auth/couple-profile', {
        partner1Name: p1.trim(),
        partner2Name: p2.trim(),
        partnerEmail: pEmail.trim(),
      });
      onCoupleProfileSaved(data.user);
      setEditing(false);
      onToast('Couple partner names updated!');
    } catch (err) {
      onToast(err.response?.data?.error || 'Could not update couple names.', true);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleToggleBothSave() {
    const nextBothSave = !bothSave;
    if ((stats.completedCount || 0) > 0) {
      const nextLabel = nextBothSave ? '2× Both Save' : '1× Shared Target';
      const confirmed = window.confirm(
        `Switching to ${nextLabel} will archive your current progress (${formatINR(
          stats.savedAmount
        )}) to Past History and reset the active milestone tiles. Continue?`
      );
      if (!confirmed) return;
    }
    setTogglingMode(true);
    try {
      const { data } = await api.patch(`/plans/${plan.id}/config`, {
        params: { ...(plan.params || {}), bothSave: nextBothSave },
      });
      onPlanUpdated(data.plan);
      onToast(
        nextBothSave
          ? '2× Both Save enabled — each partner saves the full tile amount!'
          : '1× Shared Target enabled — partners split or take turns on each tile.'
      );
    } catch (err) {
      onToast(err.response?.data?.error || 'Could not switch couple saving mode.', true);
    } finally {
      setTogglingMode(false);
    }
  }

  return (
    <section className="mb-7 bg-white rounded-2xl border border-rose-200 p-5 shadow-xs space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
            <Heart className="w-4 h-4 fill-rose-500" />
          </span>
          <div>
            <div className="text-sm font-black text-[#162032] flex items-center gap-2">
              <span>
                {partner1Name} &amp; {partner2Name}
              </span>
              {plan.priority <= 3 && !plan.isCustom && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-700">
                  Priority #{plan.priority}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500">
              Choose who is saving before tapping any milestone tile below.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {supportsBothSave && (
            <button
              type="button"
              disabled={togglingMode}
              onClick={handleToggleBothSave}
              aria-pressed={bothSave}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold border cursor-pointer transition disabled:opacity-60 ${
                bothSave
                  ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              {bothSave ? '2× Both Save: ON' : 'Switch to 2× Both Save'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            aria-expanded={editing}
            className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-[#162032] px-3 py-1.5 text-xs font-bold cursor-pointer"
          >
            <Pencil className="w-3 h-3" aria-hidden="true" />
            {editing ? 'Close' : 'Edit Names'}
          </button>
        </div>
      </div>

      {/* Inline Couple Names Editor */}
      {editing && (
        <form
          onSubmit={handleSaveNames}
          className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-[#f8f7f3] rounded-xl p-3.5 border border-[#e5e2d9]"
        >
          <div>
            <label htmlFor="couple-p1" className="block text-[10px] font-bold text-slate-600 mb-1">
              Partner 1 Name
            </label>
            <input
              id="couple-p1"
              type="text"
              required
              maxLength={40}
              value={p1}
              onChange={(e) => setP1(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
            />
          </div>
          <div>
            <label htmlFor="couple-p2" className="block text-[10px] font-bold text-slate-600 mb-1">
              Partner 2 Name
            </label>
            <input
              id="couple-p2"
              type="text"
              required
              maxLength={40}
              value={p2}
              onChange={(e) => setP2(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
            />
          </div>
          <div>
            <label htmlFor="couple-email" className="block text-[10px] font-bold text-slate-600 mb-1">
              Partner Gmail (Optional)
            </label>
            <input
              id="couple-email"
              type="email"
              value={pEmail}
              onChange={(e) => setPEmail(e.target.value)}
              placeholder="partner@gmail.com"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#162032] hover:bg-[#1f2d45] text-white px-3 py-2 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              <Check className="w-3.5 h-3.5" />
              {savingProfile ? 'Saving...' : 'Save Couple'}
            </button>
          </div>
        </form>
      )}

      {/* Partner Contribution Breakdown + Active Saver Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-center">
        {/* Active Saver Pills */}
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-rose-500" />
            Tap-to-Save Attribution
          </div>
          <div className="inline-flex flex-wrap gap-2">
            <button
              type="button"
              disabled={bothSave}
              onClick={() => onSelectSaver('partner1')}
              aria-pressed={!bothSave && activeSaver === 'partner1'}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold border transition ${
                bothSave
                  ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-600 border-slate-200'
                  : activeSaver === 'partner1'
                    ? 'bg-[#15803d] text-white border-[#166534] shadow-xs cursor-pointer'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:border-emerald-400 cursor-pointer'
              }`}
            >
              ● {partner1Name}
            </button>
            <button
              type="button"
              disabled={bothSave}
              onClick={() => onSelectSaver('partner2')}
              aria-pressed={!bothSave && activeSaver === 'partner2'}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold border transition ${
                bothSave
                  ? 'opacity-45 cursor-not-allowed bg-slate-100 text-slate-600 border-slate-200'
                  : activeSaver === 'partner2'
                    ? 'bg-rose-600 text-white border-rose-700 shadow-xs cursor-pointer'
                    : 'bg-rose-50 text-rose-800 border-rose-200 hover:border-rose-400 cursor-pointer'
              }`}
            >
              ● {partner2Name}
            </button>
            <button
              type="button"
              onClick={() => onSelectSaver('both')}
              aria-pressed={bothSave || activeSaver === 'both'}
              className={`rounded-full px-3.5 py-2 text-xs font-extrabold border cursor-pointer transition ${
                bothSave || activeSaver === 'both'
                  ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                  : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:border-indigo-400'
              }`}
            >
              ● Both (50/50)
            </button>
          </div>
          {bothSave && (
            <p className="text-[10px] font-semibold text-indigo-700 mt-1.5">
              2× Both Save credits each partner 50% (their full share) automatically.
            </p>
          )}
        </div>

        {/* Contribution Split Meter */}
        <div className="bg-[#f8f7f3] rounded-xl border border-[#e5e2d9] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold mb-1.5">
            <span className="text-emerald-700">
              {partner1Name}: {formatINR(p1Saved)} ({p1Share}%)
            </span>
            <span className="text-rose-700">
              {partner2Name}: {formatINR(p2Saved)} ({p2Share}%)
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden flex">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${stats.savedAmount > 0 ? p1Share : 50}%` }}
            />
            <div
              className="h-full bg-rose-500 transition-all duration-300"
              style={{ width: `${stats.savedAmount > 0 ? p2Share : 50}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-semibold text-slate-500 mt-1.5">
            <span>{stats.partner1Count || 0} solo tiles</span>
            <span>{stats.bothCount || 0} shared 50/50 tiles</span>
            <span>{stats.partner2Count || 0} solo tiles</span>
          </div>
        </div>
      </div>
    </section>
  );
}
