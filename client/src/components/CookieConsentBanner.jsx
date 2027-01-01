import { Link } from 'react-router-dom';
import { Cookie, X } from 'lucide-react';

export default function CookieConsentBanner({
  consent,
  isOpen,
  onAccept,
  onReject,
  onClose,
}) {
  if (!isOpen) return null;

  return (
    <aside
      aria-label="Analytics cookie consent"
      className="fixed bottom-4 inset-x-4 z-50 max-w-3xl mx-auto rounded-2xl bg-[#162032] text-white border border-white/15 p-4 sm:p-5 shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <div className="text-sm font-black">Analytics &amp; Cookie Preferences</div>
            <p className="text-xs text-slate-300 leading-relaxed">
              MoneySaving4U uses essential browser storage to keep you signed in. With your
              permission, we also load Google Analytics 4 (without names, emails, mobile numbers,
              IDs, or saving amounts) to measure page visits and feature usage. Read our{' '}
              <Link
                to="/privacy-policy/"
                className="text-amber-300 underline hover:text-amber-200 font-bold"
              >
                Privacy Policy
              </Link>
              .
            </p>
            {consent && (
              <p className="text-[11px] font-bold text-amber-300">
                Current choice: {consent === 'accepted' ? 'Analytics accepted' : 'Analytics rejected'}
              </p>
            )}
          </div>
        </div>

        {consent && onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cookie preferences"
            className="p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onReject}
          className="rounded-full border border-white/25 hover:border-white/60 text-slate-100 px-4 py-2 text-xs font-bold cursor-pointer transition"
        >
          Reject Analytics
        </button>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-full bg-amber-400 hover:bg-amber-300 text-[#162032] px-5 py-2 text-xs font-extrabold cursor-pointer transition"
        >
          Accept Analytics
        </button>
      </div>
    </aside>
  );
}
