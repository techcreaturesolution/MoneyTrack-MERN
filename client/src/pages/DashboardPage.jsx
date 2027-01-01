import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Heart,
  History,
  LayoutGrid,
  LogOut,
  RotateCcw,
  Share2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { api, formatINR, formatDateTime } from '../lib/api';
import { I18N } from '../lib/i18n';
import { useConsent } from '../lib/ConsentContext';
import {
  getSafeContentId,
  toDurationBucket,
  toMilestoneBucket,
  toTargetRangeBucket,
  trackEvent,
} from '../lib/analytics';
import SponsoredAdSlot from '../components/SponsoredAdSlot';
import PlanControlsBar from '../components/PlanControlsBar';
import CouplePartnerBar from '../components/CouplePartnerBar';

const HistoryView = lazy(() => import('../components/HistoryView'));
const ProfileModal = lazy(() => import('../components/ProfileModal'));
const CustomGoalModal = lazy(() => import('../components/CustomGoalModal'));
const ReminderModal = lazy(() => import('../components/ReminderModal'));

const DURATIONS = [
  { days: 30, label: '1 Month (30)' },
  { days: 90, label: 'Quarter (90)' },
  { days: 180, label: 'Half Year (180)' },
  { days: 365, label: '1 Year (365)' },
];

const SHORT_LABELS = {
  daily_10: '₹10 / Day',
  daily_20: '₹20 / Day',
  random_mul: 'Random × Random',
  lakh_1: '₹1 Lakh',
  lakh_2: '₹2 Lakh',
  lakh_5: '₹5 Lakh Dream',
  range_step: '₹1 → ₹365',
  weekly_52: '52-Week',
  no_spend: 'No-Spend Jar',
};

export default function DashboardPage({ onSessionChange }) {
  const navigate = useNavigate();
  const { consent, openPreferences } = useConsent();

  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [plans, setPlans] = useState([]);
  const [activePlanId, setActivePlanId] = useState(null);
  const [activeFilter, setActiveFilter] = useState(null);
  const [activeTab, setActiveTab] = useState('challenges');
  const [activeCoupleSaver, setActiveCoupleSaver] = useState('both');
  const [lang, setLang] = useState('hinglish');
  const [ads, setAds] = useState([]);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [toasts, setToasts] = useState([]);

  const lastDashboardPlanViewRef = useRef('');
  const s = I18N[lang] || I18N.hinglish;

  const pushToast = useCallback((message, isError = false) => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2800);
  }, []);

  const loadPlans = useCallback(async () => {
    const { data } = await api.get('/plans');
    setPlans(data.plans || []);
    setActivePlanId((prev) => {
      if (prev && data.plans.some((p) => p.id === prev)) return prev;
      const defaultPlan = data.plans.find((p) => p.planKey === 'lakh_2') || data.plans[0];
      return defaultPlan?.id || null;
    });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('moneytrack_token');
    if (!token) {
      onSessionChange(false);
      navigate('/login/', { replace: true });
      return;
    }

    let cancelled = false;
    async function initDashboard() {
      try {
        const [meRes, adsRes] = await Promise.all([
          api.get('/auth/me'),
          api.get('/ads').catch(() => ({ data: { ads: [] } })),
        ]);
        if (cancelled) return;
        setUser(meRes.data.user);
        setLang(meRes.data.user.language || 'hinglish');
        setAds(adsRes?.data?.ads || []);
        onSessionChange(true);
        await loadPlans();
      } catch (err) {
        if (cancelled) return;
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          localStorage.removeItem('moneytrack_token');
          onSessionChange(false);
          navigate('/login/', { replace: true });
        }
      } finally {
        if (!cancelled) setBooting(false);
      }
    }
    initDashboard();
    return () => {
      cancelled = true;
    };
  }, [loadPlans, navigate, onSessionChange]);

  function handleLogout() {
    localStorage.removeItem('moneytrack_token');
    onSessionChange(false);
    navigate('/login/', { replace: true });
  }

  const isCoupleTab = activeTab === 'couple';
  const visiblePlans = useMemo(
    () => plans.filter((p) => (isCoupleTab ? p.mode === 'couple' : p.mode !== 'couple')),
    [plans, isCoupleTab]
  );

  const activePlan = useMemo(
    () => visiblePlans.find((p) => p.id === activePlanId) || visiblePlans[0] || null,
    [visiblePlans, activePlanId]
  );

  useEffect(() => {
    if (consent !== 'accepted' || activeTab === 'history' || !activePlan) return;
    const viewKey = `${activePlan.id}:${activeTab}`;
    if (lastDashboardPlanViewRef.current === viewKey) return;
    lastDashboardPlanViewRef.current = viewKey;
    trackEvent('challenge_view', {
      challenge_type: activePlan.planType,
      content_id: getSafeContentId(activePlan),
    });
  }, [consent, activeTab, activePlan]);

  function switchTab(nextTab) {
    setActiveTab(nextTab);
    setActiveFilter(null);
    if (nextTab === 'couple') {
      const coupleList = plans.filter((p) => p.mode === 'couple');
      const priorityOne =
        coupleList.find((p) => p.planKey === 'couple_range_step') || coupleList[0];
      if (priorityOne) setActivePlanId(priorityOne.id);
    } else if (nextTab === 'challenges') {
      const soloList = plans.filter((p) => p.mode !== 'couple');
      const defaultSolo = soloList.find((p) => p.planKey === 'lakh_2') || soloList[0];
      if (defaultSolo) setActivePlanId(defaultSolo.id);
    }
  }

  function replacePlanInState(updatedPlan) {
    setPlans((prev) => prev.map((p) => (p.id === updatedPlan.id ? updatedPlan : p)));
  }

  function trackPlanProgressEvents(prevPlan, updatedPlan) {
    if (!updatedPlan) return;
    const prevCount = prevPlan?.stats?.completedCount || 0;
    const prevPercent = prevPlan?.stats?.percent || 0;
    const nextPercent = updatedPlan?.stats?.percent || 0;

    if (prevCount === 0) {
      trackEvent('challenge_start', {
        challenge_type: updatedPlan.planType,
        duration_bucket: toDurationBucket(updatedPlan.days),
      });
    }
    trackEvent('progress_update', {
      challenge_type: updatedPlan.planType,
      milestone_bucket: toMilestoneBucket(nextPercent),
    });
    if (prevPercent < 100 && nextPercent >= 100) {
      trackEvent('challenge_complete', {
        challenge_type: updatedPlan.planType,
        duration_bucket: toDurationBucket(updatedPlan.days),
      });
    }
  }

  function handleNoSpendSaved(prevPlan, updatedPlan) {
    replacePlanInState(updatedPlan);
    trackPlanProgressEvents(prevPlan, updatedPlan);
  }

  async function handleToggleTile(tileIndex) {
    if (!activePlan) return;
    const previousPlan = activePlan;
    try {
      const payload = {
        index: tileIndex,
        ...(activePlan.mode === 'couple' ? { savedBy: activeCoupleSaver } : {}),
      };
      const { data } = await api.post(`/plans/${activePlan.id}/toggle`, payload);
      replacePlanInState(data.plan);
      if (data.action === 'checked') {
        trackPlanProgressEvents(previousPlan, data.plan);
        pushToast(
          data.reminderTriggered
            ? `Saved ${formatINR(data.amount)}! 10 PM completion email logged.`
            : `Saved ${formatINR(data.amount)}!`
        );
      } else {
        pushToast(`Removed ${formatINR(data.amount)}.`);
      }
    } catch (err) {
      pushToast(err.response?.data?.error || 'Could not update milestone.', true);
    }
  }

  async function handleDurationChange(newDays) {
    if (!activePlan || activePlan.days === newDays) return;
    try {
      const { data } = await api.patch(`/plans/${activePlan.id}/config`, { days: newDays });
      replacePlanInState(data.plan);
      setActiveFilter(null);
      pushToast(`Duration switched to ${newDays} days.`);
    } catch (err) {
      pushToast(err.response?.data?.error || 'Could not change duration.', true);
    }
  }

  async function handleResetPlan() {
    if (!activePlan) return;
    const confirmed = window.confirm(
      `Reset "${activePlan.title}"? Your saved progress (${formatINR(
        activePlan.stats.savedAmount
      )}) will be archived in Past History before clearing tiles.`
    );
    if (!confirmed) return;
    try {
      const { data } = await api.post(`/plans/${activePlan.id}/reset`);
      replacePlanInState(data.plan);
      setActiveFilter(null);
      pushToast(
        data.archivedSavedAmount > 0
          ? `Plan reset! ${formatINR(data.archivedSavedAmount)} archived to Past History.`
          : 'Plan reset.'
      );
    } catch (err) {
      pushToast(err.response?.data?.error || 'Reset failed.', true);
    }
  }

  async function handleDeleteCustom(plan, e) {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Delete custom goal "${plan.title}"? Any saved progress will be archived to Past History.`
    );
    if (!confirmed) return;
    try {
      await api.delete(`/plans/${plan.id}`);
      const remaining = plans.filter((p) => p.id !== plan.id);
      setPlans(remaining);
      if (activePlanId === plan.id) {
        setActivePlanId(remaining[0]?.id || null);
      }
      pushToast(`Deleted "${plan.title}".`);
    } catch (err) {
      pushToast(err.response?.data?.error || 'Could not delete goal.', true);
    }
  }

  function handleWhatsAppShare() {
    if (!activePlan) return;
    const p1 = user?.coupleProfile?.partner1Name || user?.name || 'Partner 1';
    const p2 = user?.coupleProfile?.partner2Name || 'Partner 2';
    const msg =
      activePlan.mode === 'couple'
        ? `${p1} & ${p2} are doing the ${activePlan.title} (${formatINR(
            activePlan.targetAmount
          )}) couple challenge on MoneySaving4U! Saved ${formatINR(activePlan.stats.savedAmount)} (${
            activePlan.stats.completedCount
          }/${activePlan.stats.totalBoxes} Milestones) together so far.`
        : `I'm doing the ${activePlan.title} (${formatINR(
            activePlan.targetAmount
          )}) challenge on MoneySaving4U! Saved ${formatINR(activePlan.stats.savedAmount)} (${
            activePlan.stats.completedCount
          }/${activePlan.stats.totalBoxes} Milestones) so far.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  }

  const filterAmounts = useMemo(() => {
    if (!activePlan || activePlan.planType === 'no_spend') return [];
    const remainingMap = {};
    for (const b of activePlan.boxes || []) {
      if (remainingMap[b.amount] === undefined) remainingMap[b.amount] = 0;
      if (!activePlan.checkedMap?.[b.index]) remainingMap[b.amount] += 1;
    }
    return Object.keys(remainingMap)
      .map(Number)
      .sort((a, b) => a - b)
      .map((amt) => ({ amount: amt, left: remainingMap[amt] }));
  }, [activePlan]);

  const recentEntries = useMemo(() => {
    if (!activePlan || activePlan.planType === 'no_spend') return [];
    return [...(activePlan.checkedTiles || [])]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 12);
  }, [activePlan]);

  if (booting || !user) {
    return (
      <div className="min-h-screen bg-[#162032] text-white flex items-center justify-center text-sm font-bold">
        Loading MoneySaving4U...
      </div>
    );
  }

  const supportsDurationSwitch =
    activePlan &&
    ['daily_10', 'daily_20', 'random_mul', 'lakh_1', 'lakh_2', 'lakh_5'].includes(activePlan.planType);

  const isWeeklyPlan = activePlan?.planType === 'weekly_52';
  const avgPerPeriod = activePlan
    ? Math.round(activePlan.targetAmount / Math.max(1, activePlan.days))
    : 0;
  const avgPerMonth = activePlan
    ? isWeeklyPlan
      ? Math.round((activePlan.targetAmount / Math.max(1, activePlan.days)) * (52 / 12))
      : Math.round(avgPerPeriod * 30)
    : 0;

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#162032]">
      {/* ==================== DARK NAVY HERO ==================== */}
      <header className="bg-[#162032] text-white pt-4 pb-7">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          {/* Top Utility Nav */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <Link to="/" className="text-lg font-black tracking-tight">
                Money<span className="text-amber-400">Saving4U</span>
              </Link>
              <div className="inline-flex rounded-full bg-white/10 p-0.5 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => switchTab('challenges')}
                  aria-pressed={activeTab === 'challenges'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 cursor-pointer transition ${
                    activeTab === 'challenges'
                      ? 'bg-amber-400 text-[#162032]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.challengesTab}
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('couple')}
                  aria-pressed={activeTab === 'couple'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 cursor-pointer transition ${
                    activeTab === 'couple'
                      ? 'bg-rose-400 text-[#162032]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.coupleTab}
                </button>
                <button
                  type="button"
                  onClick={() => switchTab('history')}
                  aria-pressed={activeTab === 'history'}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 cursor-pointer transition ${
                    activeTab === 'history'
                      ? 'bg-amber-400 text-[#162032]'
                      : 'text-slate-200 hover:text-white'
                  }`}
                >
                  <History className="w-3.5 h-3.5" aria-hidden="true" />
                  {s.historyTab}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowReminderModal(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 px-3 py-1.5 text-xs font-bold text-amber-300 cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                {s.remindersBtn}
              </button>

              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                aria-label={s.bhasha}
                className="rounded-lg bg-[#1f2d45] border border-white/20 text-white px-2.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <option value="hinglish">Hinglish</option>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
              </select>

              <button
                type="button"
                onClick={() => setShowProfileModal(true)}
                aria-label="Open profile settings"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3 py-1.5 text-xs font-bold text-slate-100 cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{user.name || user.email}</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
                className="p-2 rounded-full bg-white/10 hover:bg-red-500/80 text-slate-200 hover:text-white cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {(activeTab === 'challenges' || activeTab === 'couple') && activePlan && (
            <>
              {/* Plan Preset Pill Bar */}
              <div className="overflow-x-auto no-scrollbar mb-4">
                <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/7 border border-white/12">
                  {visiblePlans.map((p) => {
                    const isActive = p.id === activePlan.id;
                    const pillAvg = Math.round(p.targetAmount / Math.max(1, p.days));
                    const mainLabel = p.isCustom
                      ? p.title
                      : SHORT_LABELS[p.planType] || p.title;
                    return (
                      <div key={p.id} className="relative inline-flex items-center">
                        <button
                          type="button"
                          onClick={() => {
                            setActivePlanId(p.id);
                            setActiveFilter(null);
                          }}
                          aria-pressed={isActive}
                          className={`rounded-full px-3.5 py-2 text-center whitespace-nowrap cursor-pointer transition ${
                            p.isCustom ? 'pr-7' : ''
                          } ${
                            isActive
                              ? isCoupleTab
                                ? 'bg-rose-400 text-[#162032]'
                                : 'bg-amber-400 text-[#162032]'
                              : 'text-slate-200 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <div className="text-xs font-extrabold leading-tight flex items-center justify-center gap-1">
                            {isCoupleTab && !p.isCustom && (
                              <span
                                className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                                  isActive ? 'bg-[#162032]/15 text-[#162032]' : 'bg-white/15 text-rose-200'
                                }`}
                              >
                                #{p.priority}
                              </span>
                            )}
                            <span>{mainLabel}</span>
                          </div>
                          <div className="text-[10px] font-semibold opacity-80 leading-tight mt-0.5">
                            {p.planType === 'no_spend'
                              ? formatINR(p.stats.savedAmount)
                              : p.planType === 'weekly_52'
                                ? `${formatINR(pillAvg)}/wk`
                                : `${formatINR(pillAvg)}${s.perDay}`}
                          </div>
                        </button>
                        {p.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => handleDeleteCustom(p, e)}
                            title="Delete custom goal"
                            aria-label={`Delete custom goal ${p.title}`}
                            className={`absolute right-1.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center cursor-pointer ${
                              isActive
                                ? 'bg-[#162032]/20 text-[#162032] hover:bg-red-600 hover:text-white'
                                : 'bg-white/20 text-white hover:bg-red-600'
                            }`}
                          >
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowCustomModal(true)}
                    className="rounded-full border border-dashed border-white/35 hover:border-amber-400 hover:text-amber-300 px-3.5 py-2 text-xs font-bold text-slate-100 whitespace-nowrap cursor-pointer transition"
                  >
                    {isCoupleTab ? s.coupleGoal : s.customGoal}
                  </button>
                </div>
              </div>

              {/* Duration Switcher */}
              {supportsDurationSwitch && (
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    {s.duration}
                  </span>
                  <div className="inline-flex flex-wrap gap-1.5">
                    {DURATIONS.map((d) => (
                      <button
                        key={d.days}
                        type="button"
                        onClick={() => handleDurationChange(d.days)}
                        aria-pressed={activePlan.days === d.days}
                        className={`rounded-full px-3 py-1 text-xs font-bold border cursor-pointer transition ${
                          activePlan.days === d.days
                            ? 'bg-white text-[#162032] border-white'
                            : 'bg-white/5 text-slate-200 border-white/20 hover:bg-white/15'
                        }`}
                      >
                        {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Hero Title & Progress */}
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight mb-1.5">
                {activePlan.title}
                {activePlan.planType !== 'no_spend' && (
                  <span className="text-amber-400"> · {formatINR(activePlan.targetAmount)}</span>
                )}
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mb-5">
                {activePlan.planType === 'no_spend'
                  ? `Target ${formatINR(activePlan.targetAmount)} · Every skipped impulse spend builds your jar.`
                  : isWeeklyPlan
                    ? `${activePlan.boxes.length} Weeks · Average ${formatINR(avgPerPeriod)}/week (~${formatINR(
                        avgPerMonth
                      )}/month).`
                    : `${activePlan.boxes.length} Milestones · Average ${formatINR(avgPerPeriod)}/day (~${formatINR(
                        avgPerMonth
                      )}/month).`}
              </p>

              <div className="flex flex-wrap items-end justify-between gap-4 mb-3">
                <div>
                  <div className="text-4xl sm:text-5xl font-black text-amber-400 leading-none">
                    {formatINR(activePlan.stats.savedAmount)}
                  </div>
                  <div className="text-xs text-slate-300 font-medium mt-1.5">
                    {s.savedMeta(
                      formatINR(activePlan.targetAmount),
                      formatINR(activePlan.stats.remainingAmount)
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-base sm:text-lg font-extrabold">
                    {activePlan.stats.completedCount} / {activePlan.stats.totalBoxes} Milestones
                  </div>
                  <div className="text-xs text-slate-300 mt-1">
                    {s.todayMeta(formatINR(activePlan.stats.todaySaved), activePlan.stats.percent)}
                  </div>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#2a3952] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-500 transition-all duration-300"
                  style={{ width: `${activePlan.stats.percent}%` }}
                />
              </div>

              <div className="flex justify-end mt-3">
                <button
                  type="button"
                  onClick={handleResetPlan}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/25 hover:border-white/60 text-slate-200 hover:text-white px-3.5 py-1 text-xs font-bold cursor-pointer transition"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  {s.reset}
                </button>
              </div>
            </>
          )}

          {activeTab === 'history' && (
            <div className="py-2">
              <h1 className="text-2xl sm:text-3xl font-black">Past Saving Data &amp; Streaks</h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                All your active milestones, archived plans, daily IST streak, and 10 PM completion records stored in MongoDB.
              </p>
            </div>
          )}
        </div>
      </header>

      {/* ==================== MAIN BODY ==================== */}
      <main className="max-w-[1180px] mx-auto px-4 sm:px-6 py-7">
        {activeTab === 'history' ? (
          <>
            <Suspense
              fallback={
                <div className="py-12 text-center text-sm font-semibold text-slate-600">
                  Loading past saving data...
                </div>
              }
            >
              <HistoryView plans={plans} />
            </Suspense>
            <SponsoredAdSlot ads={ads} placement="grid" />
          </>
        ) : (
          activePlan && (
            <>
              {/* Couple Partner Tracking & 2x Mode Controls */}
              {activePlan.mode === 'couple' && (
                <CouplePartnerBar
                  user={user}
                  plan={activePlan}
                  activeSaver={activeCoupleSaver}
                  onSelectSaver={setActiveCoupleSaver}
                  onCoupleProfileSaved={(updatedUser) => setUser(updatedUser)}
                  onPlanUpdated={replacePlanInState}
                  onToast={pushToast}
                />
              )}

              {/* Plan-Specific Parameter / Action Controls */}
              <PlanControlsBar
                plan={activePlan}
                onPlanUpdated={replacePlanInState}
                onNoSpendSaved={handleNoSpendSaved}
                onToggleTile={handleToggleTile}
                onToast={pushToast}
              />

              {/* Filter Pills + Unified Milestone Sheet (all tile-based plans) */}
              {activePlan.planType !== 'no_spend' && (
                <>
                  {filterAmounts.length > 1 && filterAmounts.length <= 24 && (
                    <section className="mb-7">
                      <h2 className="text-lg font-extrabold text-[#162032] mb-2.5">
                        {s.filterTitle}
                      </h2>
                      <div className="flex flex-wrap gap-2 mb-2">
                        {filterAmounts.map((item) => {
                          const selected = activeFilter === item.amount;
                          const done = item.left === 0;
                          return (
                            <button
                              key={item.amount}
                              type="button"
                              onClick={() =>
                                setActiveFilter(selected ? null : item.amount)
                              }
                              aria-pressed={selected}
                              className={`rounded-full px-3.5 py-2 border inline-flex items-baseline gap-1.5 cursor-pointer transition ${
                                selected
                                  ? 'bg-[#fff8ea] border-amber-500 ring-2 ring-amber-200'
                                  : done
                                    ? 'bg-emerald-50 border-emerald-200 opacity-75'
                                    : 'bg-white border-[#e5e2d9] hover:border-amber-400'
                              }`}
                            >
                              <span className="text-xs font-extrabold text-[#162032]">
                                {formatINR(item.amount)}
                              </span>
                              <span className="text-[11px] font-semibold text-slate-600">
                                {s.leftCount(item.left)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <p className="text-xs text-slate-600">{s.filterHelper}</p>
                    </section>
                  )}

                  <section className="mb-7">
                    <div className="flex items-center justify-between mb-2.5">
                      <h2 className="text-lg font-extrabold text-[#162032]">
                        {s.allMilestones(activePlan.boxes.length)}
                      </h2>
                      <span className="text-sm font-extrabold text-slate-600">
                        {activePlan.stats.completedCount} / {activePlan.boxes.length}
                      </span>
                    </div>

                    <div className="bg-white rounded-2xl border border-[#e5e2d9] p-3.5 sm:p-5 shadow-xs">
                      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-10 lg:grid-cols-12 gap-2">
                        {activePlan.boxes.map((box) => {
                          const checkedTile = activePlan.checkedMap?.[box.index];
                          const isDone = Boolean(checkedTile);
                          const isHighlighted =
                            !isDone && activeFilter !== null && box.amount === activeFilter;
                          const isDimmed =
                            !isDone && activeFilter !== null && box.amount !== activeFilter;

                          const doneColorClass =
                            activePlan.mode === 'couple' && checkedTile?.savedBy === 'partner2'
                              ? 'bg-rose-600 border-rose-700 text-white hover:bg-rose-700'
                              : activePlan.mode === 'couple' && checkedTile?.savedBy === 'both'
                                ? 'bg-indigo-600 border-indigo-700 text-white hover:bg-indigo-700'
                                : 'bg-[#15803d] border-[#166534] text-white hover:bg-[#166534]';

                          const tileLabel = box.label || `#${box.index + 1}`;
                          return (
                            <button
                              key={box.index}
                              type="button"
                              onClick={() => handleToggleTile(box.index)}
                              aria-pressed={isDone}
                              aria-label={`Milestone ${tileLabel}, ${formatINR(box.amount)}, ${
                                isDone ? 'saved' : 'not saved'
                              }`}
                              className={`rounded-xl border px-1.5 py-2.5 min-h-[44px] flex flex-col items-center justify-center text-center font-extrabold text-xs cursor-pointer transition select-none ${
                                isDone
                                  ? doneColorClass
                                  : isHighlighted
                                    ? 'bg-[#fff8ea] border-amber-500 ring-2 ring-amber-300 text-[#162032]'
                                    : isDimmed
                                      ? 'bg-[#f4f3ef] border-[#e5e2d9] text-[#162032] opacity-40'
                                      : 'bg-[#f4f3ef] border-[#e5e2d9] text-[#162032] hover:bg-[#eceae3] hover:border-slate-300'
                              }`}
                            >
                              {box.expression && (
                                <span
                                  className={`text-[10px] font-bold leading-none mb-0.5 ${
                                    isDone ? 'text-emerald-100' : 'text-amber-800'
                                  }`}
                                >
                                  {box.expression}
                                </span>
                              )}
                              {box.label && !box.expression && activePlan.planType === 'weekly_52' && (
                                <span
                                  className={`text-[10px] font-bold leading-none mb-0.5 ${
                                    isDone ? 'text-emerald-100' : 'text-slate-600'
                                  }`}
                                >
                                  {box.label}
                                </span>
                              )}
                              <span>
                                {isDone ? '✓ ' : ''}
                                {formatINR(box.amount)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </section>

                  {/* Sponsored Suggestive Website Banner */}
                  <SponsoredAdSlot ads={ads} placement="banner" />

                  {/* Recent Savings */}
                  <section className="mb-7">
                    <h2 className="text-lg font-extrabold text-[#162032] mb-2.5">
                      {s.recentTitle}
                    </h2>
                    {recentEntries.length === 0 ? (
                      <p className="text-xs text-slate-600">{s.recentEmpty}</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {recentEntries.map((item) => (
                          <div
                            key={`${item.index}_${item.timestamp}`}
                            className="bg-white rounded-xl border border-[#e5e2d9] px-3.5 py-3 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="text-sm font-extrabold text-emerald-700">
                                {formatINR(item.amount)}
                                {item.expression ? (
                                  <span className="ml-1.5 text-xs text-amber-800">
                                    ({item.expression})
                                  </span>
                                ) : null}
                              </div>
                              <div className="text-[11px] text-slate-600 mt-0.5">
                                Milestone #{item.index + 1} · {formatDateTime(item.timestamp)}
                                {activePlan.mode === 'couple' && item.savedBy && item.savedBy !== 'self' && (
                                  <span className="ml-1.5 font-bold text-indigo-700">
                                    ·{' '}
                                    {item.savedBy === 'partner1'
                                      ? user?.coupleProfile?.partner1Name || user?.name || 'Partner 1'
                                      : item.savedBy === 'partner2'
                                        ? user?.coupleProfile?.partner2Name || 'Partner 2'
                                        : 'Both 50/50'}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleToggleTile(item.index)}
                              aria-label={`Undo milestone #${item.index + 1}`}
                              className="rounded-lg bg-slate-100 hover:bg-red-100 text-slate-700 hover:text-red-700 px-3 py-1.5 text-xs font-bold cursor-pointer"
                            >
                              {s.undo}
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* Share Section */}
              <section className="mb-6">
                <h2 className="text-lg font-extrabold text-[#162032] mb-2.5">{s.shareTitle}</h2>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={handleWhatsAppShare}
                    className="inline-flex items-center gap-2 rounded-full bg-[#15803d] hover:bg-emerald-800 text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    {s.whatsapp}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className="inline-flex items-center gap-2 rounded-full bg-white border border-[#162032] hover:bg-slate-100 text-[#162032] px-5 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5" aria-hidden="true" />
                    View Past Saving History
                  </button>
                </div>
              </section>

              {/* Suggestive Finance Websites Grid */}
              <SponsoredAdSlot ads={ads} placement="grid" />
            </>
          )
        )}
      </main>

      <footer className="max-w-[1180px] mx-auto px-4 sm:px-6 pb-8 pt-4 border-t border-[#e5e2d9] flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <span>MoneySaving4U records your saving milestones and does not hold money.</span>
        <div className="flex items-center gap-4 font-bold">
          <Link to="/privacy-policy/" className="hover:text-[#162032] underline">
            Privacy Policy
          </Link>
          <button
            type="button"
            onClick={openPreferences}
            className="hover:text-[#162032] cursor-pointer"
          >
            Cookie Preferences
          </button>
        </div>
      </footer>

      {/* ==================== MODALS ==================== */}
      <Suspense fallback={null}>
        {(!user.profileCompleted || showProfileModal) && (
          <ProfileModal
            user={user}
            blocking={!user.profileCompleted}
            onClose={() => setShowProfileModal(false)}
            onSaved={(updatedUser) => {
              setUser(updatedUser);
              setShowProfileModal(false);
              pushToast('Profile saved!');
            }}
          />
        )}

        {showCustomModal && (
          <CustomGoalModal
            mode={isCoupleTab ? 'couple' : 'solo'}
            onClose={() => setShowCustomModal(false)}
            onCreated={(newPlan) => {
              setPlans((prev) => [...prev, newPlan]);
              setActivePlanId(newPlan.id);
              setShowCustomModal(false);
              trackEvent('goal_create', {
                goal_type: newPlan.mode === 'couple' ? 'couple_custom' : 'solo_custom',
                target_range: toTargetRangeBucket(newPlan.targetAmount),
              });
              pushToast(`Created "${newPlan.title}"!`);
            }}
          />
        )}

        {showReminderModal && (
          <ReminderModal
            user={user}
            onClose={() => setShowReminderModal(false)}
            onSettingsUpdated={(reminderSettings) =>
              setUser((prev) => ({ ...prev, reminderSettings }))
            }
            onToast={pushToast}
          />
        )}
      </Suspense>

      {/* Toasts */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-xs pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold text-white shadow-lg ${
              t.isError ? 'bg-red-600' : 'bg-[#162032]'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
