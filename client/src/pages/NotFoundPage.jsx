import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage({ hasSession = false }) {
  return (
    <div className="min-h-screen bg-[#f8f7f3] text-[#162032] flex flex-col">
      <header className="bg-[#162032] text-white">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-lg font-black tracking-tight">
            Money<span className="text-amber-400">Saving4U</span>
          </Link>
          <Link
            to={hasSession ? '/dashboard/' : '/login/'}
            className="rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-4 py-1.5 text-xs font-extrabold transition"
          >
            {hasSession ? 'Go to dashboard' : 'Sign In'}
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#e5e2d9] p-8 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
            <Compass className="w-6 h-6" />
          </div>
          <p className="text-xs font-black uppercase tracking-widest text-amber-700 mb-1">
            404 Error
          </p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#162032] mb-2">Page Not Found</h1>
          <p className="text-sm text-slate-600 mb-6">
            The page you are looking for does not exist or may have moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-bold transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Homepage
            </Link>
            <Link
              to={hasSession ? '/dashboard/' : '/login/'}
              className="inline-flex items-center gap-2 rounded-full border border-[#162032] hover:bg-slate-100 text-[#162032] px-5 py-2.5 text-xs font-bold transition"
            >
              {hasSession ? 'Go to dashboard' : 'Sign in with Gmail'}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
