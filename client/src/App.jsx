import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ConsentContext } from './lib/ConsentContext';
import {
  disableGoogleAnalytics,
  enableGoogleAnalytics,
  getStoredConsent,
  saveConsentChoice,
  trackEvent,
  trackPageView,
} from './lib/analytics';
import { getSeoForPath } from './seo/pages';
import SeoHead from './components/SeoHead';
import CookieConsentBanner from './components/CookieConsentBanner';
import HomePage from './pages/HomePage';
import HowItWorksPage from './pages/HowItWorksPage';
import SavingsChallengesPage from './pages/SavingsChallengesPage';
import Weekly52ChallengePage from './pages/Weekly52ChallengePage';
import DailyChallengePage from './pages/DailyChallengePage';
import SavingsGoalTrackerPage from './pages/SavingsGoalTrackerPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import NotFoundPage from './pages/NotFoundPage';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));

const PRIVATE_FALLBACK = (
  <div className="min-h-screen bg-[#162032] text-white flex items-center justify-center text-sm font-bold">
    Loading MoneySaving4U...
  </div>
);

export default function App({ isServerRender = false }) {
  const location = useLocation();
  const seo = useMemo(() => getSeoForPath(location.pathname), [location.pathname]);

  const [hasSession, setHasSession] = useState(false);
  const [consent, setConsent] = useState(null);
  const [consentBannerOpen, setConsentBannerOpen] = useState(false);
  const lastPublicChallengeViewRef = useRef('');

  useEffect(() => {
    if (isServerRender) return;
    const savedConsent = getStoredConsent();
    if (savedConsent) {
      setConsent(savedConsent);
      if (savedConsent === 'accepted') {
        enableGoogleAnalytics();
      }
    } else {
      setConsentBannerOpen(true);
    }

    if (localStorage.getItem('moneytrack_token')) {
      setHasSession(true);
    }
  }, [isServerRender]);

  useEffect(() => {
    if (isServerRender || consent !== 'accepted') return;
    trackPageView(location.pathname, seo?.title);

    const normalized =
      location.pathname === '/'
        ? '/'
        : location.pathname.endsWith('/')
          ? location.pathname
          : `${location.pathname}/`;
    const publicChallengeMap = {
      '/savings-challenges/': { challenge_type: 'hub', content_id: 'savings_challenges_hub' },
      '/52-week-savings-challenge/': { challenge_type: 'weekly_52', content_id: 'weekly_52' },
      '/daily-savings-challenge/': { challenge_type: 'daily', content_id: 'daily_challenges' },
    };
    const publicChallenge = publicChallengeMap[normalized];
    if (publicChallenge && lastPublicChallengeViewRef.current !== normalized) {
      lastPublicChallengeViewRef.current = normalized;
      trackEvent('challenge_view', publicChallenge);
    } else if (!publicChallenge) {
      lastPublicChallengeViewRef.current = '';
    }
  }, [isServerRender, consent, location.pathname, seo?.title]);

  function handleAcceptConsent() {
    saveConsentChoice('accepted');
    setConsent('accepted');
    setConsentBannerOpen(false);
    enableGoogleAnalytics();
  }

  function handleRejectConsent() {
    saveConsentChoice('rejected');
    setConsent('rejected');
    setConsentBannerOpen(false);
    disableGoogleAnalytics();
    lastPublicChallengeViewRef.current = '';
  }

  const consentContextValue = useMemo(
    () => ({
      consent,
      openPreferences: () => setConsentBannerOpen(true),
    }),
    [consent]
  );

  return (
    <ConsentContext.Provider value={consentContextValue}>
      <SeoHead seo={seo} />
      <Routes>
        <Route path="/" element={<HomePage hasSession={hasSession} />} />
        <Route path="/how-it-works" element={<HowItWorksPage hasSession={hasSession} />} />
        <Route path="/how-it-works/" element={<HowItWorksPage hasSession={hasSession} />} />
        <Route
          path="/savings-challenges"
          element={<SavingsChallengesPage hasSession={hasSession} />}
        />
        <Route
          path="/savings-challenges/"
          element={<SavingsChallengesPage hasSession={hasSession} />}
        />
        <Route
          path="/52-week-savings-challenge"
          element={<Weekly52ChallengePage hasSession={hasSession} />}
        />
        <Route
          path="/52-week-savings-challenge/"
          element={<Weekly52ChallengePage hasSession={hasSession} />}
        />
        <Route
          path="/daily-savings-challenge"
          element={<DailyChallengePage hasSession={hasSession} />}
        />
        <Route
          path="/daily-savings-challenge/"
          element={<DailyChallengePage hasSession={hasSession} />}
        />
        <Route
          path="/savings-goal-tracker"
          element={<SavingsGoalTrackerPage hasSession={hasSession} />}
        />
        <Route
          path="/savings-goal-tracker/"
          element={<SavingsGoalTrackerPage hasSession={hasSession} />}
        />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage hasSession={hasSession} />} />
        <Route path="/privacy-policy/" element={<PrivacyPolicyPage hasSession={hasSession} />} />
        <Route
          path="/login"
          element={
            isServerRender ? (
              PRIVATE_FALLBACK
            ) : (
              <Suspense fallback={PRIVATE_FALLBACK}>
                <LoginPage onSessionChange={setHasSession} />
              </Suspense>
            )
          }
        />
        <Route
          path="/login/"
          element={
            isServerRender ? (
              PRIVATE_FALLBACK
            ) : (
              <Suspense fallback={PRIVATE_FALLBACK}>
                <LoginPage onSessionChange={setHasSession} />
              </Suspense>
            )
          }
        />
        <Route
          path="/dashboard"
          element={
            isServerRender ? (
              PRIVATE_FALLBACK
            ) : (
              <Suspense fallback={PRIVATE_FALLBACK}>
                <DashboardPage onSessionChange={setHasSession} />
              </Suspense>
            )
          }
        />
        <Route
          path="/dashboard/"
          element={
            isServerRender ? (
              PRIVATE_FALLBACK
            ) : (
              <Suspense fallback={PRIVATE_FALLBACK}>
                <DashboardPage onSessionChange={setHasSession} />
              </Suspense>
            )
          }
        />
        <Route path="*" element={<NotFoundPage hasSession={hasSession} />} />
      </Routes>
      <CookieConsentBanner
        consent={consent}
        isOpen={consentBannerOpen}
        onAccept={handleAcceptConsent}
        onReject={handleRejectConsent}
        onClose={() => setConsentBannerOpen(false)}
      />
    </ConsentContext.Provider>
  );
}
