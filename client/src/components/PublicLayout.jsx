import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { getSeoForPath } from '../seo/pages';
import { useConsent } from '../lib/ConsentContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/how-it-works/', label: 'How It Works' },
  { to: '/savings-challenges/', label: 'Challenges' },
  { to: '/52-week-savings-challenge/', label: '52-Week' },
  { to: '/daily-savings-challenge/', label: 'Daily' },
  { to: '/savings-goal-tracker/', label: 'Goal Tracker' },
];

export default function PublicLayout({ hasSession = false, hero, children }) {
  const { pathname } = useLocation();
  const { openPreferences } = useConsent();
  const normalized = pathname === '/' ? '/' : pathname.endsWith('/') ? pathname : `${pathname}/`;
  const seo = getSeoForPath(normalized);
  const breadcrumbs = Array.isArray(seo?.breadcrumbs) ? seo.breadcrumbs : [];

  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#162032] flex flex-col">
      <header className="bg-[#162032] text-white">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 pt-5 pb-12">
          <nav
            aria-label="Primary navigation"
            className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-8 border-b border-white/10"
          >
            <Link to="/" className="text-xl font-black tracking-tight">
              Money<span className="text-amber-400">Saving4U</span>
            </Link>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm font-bold">
              {NAV_LINKS.map((item) => {
                const isActive = normalized === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={isActive ? 'page' : undefined}
                    className={`transition ${
                      isActive ? 'text-amber-400' : 'text-slate-200 hover:text-amber-300'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <Link
                to={hasSession ? '/dashboard/' : '/login/'}
                className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-4 py-2 text-xs sm:text-sm font-extrabold transition"
              >
                {hasSession ? 'Go to dashboard' : 'Sign in with Gmail'}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </nav>

          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="mb-4">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-300">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <li key={crumb.path} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-500" />}
                      {isLast ? (
                        <span aria-current="page" className="text-amber-300 font-bold">
                          {crumb.name}
                        </span>
                      ) : (
                        <Link to={crumb.path} className="hover:text-amber-300 transition">
                          {crumb.name}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {hero}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#162032] text-slate-300 border-t border-white/10">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          <div className="space-y-1">
            <div className="font-black text-white text-sm">
              Money<span className="text-amber-400">Saving4U</span>
            </div>
            <p className="text-slate-400">
              MoneySaving4U records your saving milestones and does not hold money or connect to bank accounts.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4 font-bold">
            {NAV_LINKS.map((item) => (
              <Link key={item.to} to={item.to} className="hover:text-amber-300 transition">
                {item.label}
              </Link>
            ))}
            <Link to="/privacy-policy/" className="hover:text-amber-300 transition">
              Privacy Policy
            </Link>
            <button
              type="button"
              onClick={openPreferences}
              className="hover:text-amber-300 transition cursor-pointer"
            >
              Cookie Preferences
            </button>
            <Link
              to={hasSession ? '/dashboard/' : '/login/'}
              className="hover:text-amber-300 transition text-amber-300"
            >
              {hasSession ? 'Go to dashboard' : 'Sign In'}
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
