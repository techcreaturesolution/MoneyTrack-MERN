import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ShieldCheck, BellRing, Sparkles, CheckCircle2, ArrowLeft } from 'lucide-react';
import { api } from '../lib/api';
import { useConsent } from '../lib/ConsentContext';

let initializedGoogleClientId = null;

export default function LoginView({ authConfig, onLoginSuccess }) {
  const { openPreferences } = useConsent();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const googleBtnRef = useRef(null);
  const onLoginSuccessRef = useRef(onLoginSuccess);

  useEffect(() => {
    onLoginSuccessRef.current = onLoginSuccess;
  }, [onLoginSuccess]);

  const clientId = authConfig?.googleClientId || import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

  useEffect(() => {
    if (!clientId) return;
    let active = true;
    const scriptId = 'google-gsi-client';

    const renderButton = () => {
      if (!active || !window.google?.accounts?.id || !googleBtnRef.current) return;
      if (initializedGoogleClientId !== clientId) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async (response) => {
            setError('');
            setLoading(true);
            try {
              const { data } = await api.post('/auth/google', { credential: response.credential });
              onLoginSuccessRef.current(data.token, data.user, {
                isNewUser: Boolean(data.isNewUser),
                method: 'google',
              });
            } catch (err) {
              setError(err.response?.data?.error || 'Google sign-in failed.');
            } finally {
              setLoading(false);
            }
          },
        });
        initializedGoogleClientId = clientId;
      }
      googleBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: 'filled_blue',
        size: 'large',
        width: 320,
        text: 'signin_with',
        shape: 'pill',
      });
    };

    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }

    if (window.google?.accounts?.id) {
      renderButton();
    } else {
      script.addEventListener('load', renderButton);
    }

    return () => {
      active = false;
      script.removeEventListener('load', renderButton);
    };
  }, [clientId]);

  async function handleDevGmailLogin(e, overrideEmail) {
    if (e) e.preventDefault();
    setError('');
    const targetEmail = (overrideEmail || email).trim().toLowerCase();
    if (!/^[^@\s]+@(gmail\.com|googlemail\.com)$/i.test(targetEmail)) {
      setError('Only Gmail accounts (@gmail.com) are allowed.');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/dev-gmail', {
        email: targetEmail,
        name: name.trim() || undefined,
      });
      onLoginSuccess(data.token, data.user, {
        isNewUser: Boolean(data.isNewUser),
        method: 'dev_gmail',
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Sign-in failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#162032] text-white flex flex-col">
      <div className="max-w-5xl w-full mx-auto px-5 py-10 md:py-16 flex-1 grid md:grid-cols-2 gap-10 items-center">
        {/* Left: Product Pitch */}
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-amber-300 mb-5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to MoneySaving4U
          </Link>
          <div className="block" />
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-400/30 px-3.5 py-1.5 text-xs font-bold text-amber-300 mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            MoneySaving4U · Milestones Savings Challenge
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight mb-4">
            Save every day, <span className="text-amber-400">one milestone</span> at a time.
          </h1>
          <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
            Track Daily ₹10, Daily ₹20, Random × Random, ₹1 Lakh, ₹2 Lakh, parameterized ₹1 → ₹365,
            52-Week Escalator, No-Spend Jar, and Custom Goals — synced to your Gmail account with 10:00 PM IST email reminders.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-200">
            {[
              '6+ built-in saving plans + custom goals',
              'Past saving ledger & daily streaks in MongoDB',
              '10:00 PM IST email reminders & completion alerts',
              'Gmail-only login with Email, Name & Mobile profile',
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 bg-white/5 border border-white/10 rounded-xl p-3"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Gmail-Only Auth Card */}
        <div className="bg-white text-[#162032] rounded-2xl p-6 md:p-8 shadow-2xl border border-[#e5e2d9]">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-[#162032] text-amber-400 flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black">Sign in with Gmail</h2>
              <p className="text-xs text-slate-500 font-medium">
                Gmail login only · Complete your profile after sign-in
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-xs font-semibold"
            >
              {error}
            </div>
          )}

          {clientId && (
            <div className="mt-5 flex flex-col items-center">
              <div ref={googleBtnRef} />
            </div>
          )}

          {authConfig?.devAuthEnabled !== false && (
            <form onSubmit={handleDevGmailLogin} className="mt-5 space-y-3.5">
              {clientId && (
                <div className="relative text-center text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <span className="bg-white px-2 relative z-10">or dev Gmail fallback</span>
                  <div className="absolute inset-x-0 top-1/2 border-t border-slate-200" />
                </div>
              )}

              <div>
                <label htmlFor="login-email" className="block text-xs font-bold text-[#162032] mb-1">
                  Gmail Address (@gmail.com only)
                </label>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                />
              </div>

              <div>
                <label htmlFor="login-name" className="block text-xs font-bold text-[#162032] mb-1">
                  Display Name (optional — confirmed in profile)
                </label>
                <input
                  id="login-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white font-bold py-3 text-sm transition cursor-pointer disabled:opacity-60"
              >
                {loading ? 'Signing in...' : 'Continue with Gmail'}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={() => handleDevGmailLogin(null, 'demo.saver@gmail.com')}
                className="w-full rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-[#162032] font-bold py-2.5 text-xs transition cursor-pointer"
              >
                Quick Demo Login (demo.saver@gmail.com)
              </button>
            </form>
          )}

          <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              Gmail-only auth
            </span>
            <div className="flex items-center gap-3">
              <Link to="/privacy-policy/" className="font-bold text-[#162032] underline hover:text-amber-700">
                Privacy Policy
              </Link>
              <button
                type="button"
                onClick={openPreferences}
                className="font-bold text-slate-600 hover:text-[#162032] cursor-pointer"
              >
                Cookie Preferences
              </button>
            </div>
            <span className="inline-flex items-center gap-1">
              <BellRing className="w-3.5 h-3.5 text-amber-600" />
              Daily IST Mail Alerts
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
