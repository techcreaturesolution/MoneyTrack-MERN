import { ArrowRight, Cookie, Mail, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../components/PublicLayout';
import { useConsent } from '../lib/ConsentContext';

const RETENTION_ROWS = [
  ['User profile information', 'Until account deletion or the purpose of collection ends.'],
  ['Mobile numbers', 'Until account deletion or the relevant purpose ends.'],
  ['Account activity logs', '12 months.'],
  ['Google Analytics data', '14 months.'],
  ['Reminder logs', '90 days.'],
  [
    'Deletion requests',
    'Processed within 30 days, subject to applicable legal and regulatory retention requirements.',
  ],
];

export default function PrivacyPolicyPage({ hasSession = false }) {
  const { consent, openPreferences } = useConsent();

  const hero = (
    <div className="max-w-3xl">
      <p className="text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-3">
        Owner: Tech Creature Solution
      </p>
      <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-4">
        Privacy Policy
      </h1>
      <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
        This Privacy Policy explains what information MoneySaving4U collects, stores, and uses when
        you visit <strong>https://moneysaving4u.com/</strong> or sign in to track your savings
        challenges.
      </p>
    </div>
  );

  return (
    <PublicLayout hasSession={hasSession} hero={hero}>
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* 1. Operator & Contact */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-2 shadow-xs">
          <h2 className="text-xl font-black">1. Who Operates MoneySaving4U</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            MoneySaving4U is operated by <strong>Tech Creature Solution</strong>. For any privacy,
            data, or account questions, contact us at{' '}
            <a
              href="mailto:moneysaving4u2000@gmail.com"
              className="font-bold text-amber-700 underline hover:text-amber-800"
            >
              moneysaving4u2000@gmail.com
            </a>
            .
          </p>
          <p className="text-xs text-slate-600">
            MoneySaving4U is a milestone savings tracker only. It records the savings entries you
            log yourself and does not hold money or connect to bank accounts.
          </p>
        </section>

        {/* 2. Information Collected & Stored */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-4 shadow-xs">
          <h2 className="text-xl font-black">2. Information We Collect and Store</h2>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-[#162032]">
              A. Account &amp; Profile Details
            </h3>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              <li>
                <strong>Google Sign-In details:</strong> Verified Gmail address (
                <code>@gmail.com</code> / <code>@googlemail.com</code>), Google account ID,
                display name, and profile image URL provided when you sign in with Google.
              </li>
              <li>
                <strong>Profile completion fields:</strong> Your full name and 10-digit mobile
                number.
              </li>
              <li>
                <strong>App preferences:</strong> Selected UI language (Hinglish, English, or
                हिन्दी) and daily IST email reminder preferences (reminder time, completion
                confirmation toggle, and enabled status).
              </li>
              <li>
                <strong>Couple profile (optional):</strong> Partner 1 name, Partner 2 name, and
                optional partner Gmail address if you update Couple Mode names.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-[#162032]">
              B. Savings Plans, Activity Logs &amp; Reminder Logs
            </h3>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              <li>
                <strong>Saving plans and custom goals:</strong> Selected built-in challenges, custom
                goal titles/causes, target amounts, durations, plan settings, checked milestone
                tiles, and No-Spend Day Jar entries.
              </li>
              <li>
                <strong>Saving activity ledger &amp; archives:</strong> Entry amounts, timestamps,
                IST date keys, partner attribution, and archived plan snapshots created when you
                reset, reconfigure, or delete a custom plan. You can export your ledger as a CSV
                file from the dashboard.
              </li>
              <li>
                <strong>Reminder logs:</strong> Recipient Gmail address, reminder type, IST date,
                email subject/body, and delivery status for scheduled reminder, completion, and test
                emails.
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-[#162032]">
              C. Browser Storage &amp; Third-Party Services
            </h3>
            <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
              <li>
                <strong>Essential sign-in token:</strong> Stored in browser{' '}
                <code>localStorage</code> to keep your session signed in for up to 30 days.
              </li>
              <li>
                <strong>Analytics consent choice:</strong> Stored in browser{' '}
                <code>localStorage</code> to remember whether you accepted or rejected Google
                Analytics.
              </li>
              <li>
                <strong>Google Identity Services:</strong> Loaded on the sign-in page to process
                Gmail authentication.
              </li>
              <li>
                <strong>Optional ads &amp; external links:</strong> Curated finance resource links
                and optional WhatsApp progress sharing when clicked by you (plus Google AdSense only
                when configured).
              </li>
            </ul>
          </div>
        </section>

        {/* 3. Why We Collect Mobile Numbers */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-3 shadow-xs">
          <h2 className="text-xl font-black">3. Why We Collect Mobile Numbers</h2>
          <p className="text-sm text-slate-700">Mobile numbers are collected to:</p>
          <ul className="list-disc pl-5 text-sm text-slate-700 space-y-1">
            <li>Maintain user profile records.</li>
            <li>Verify user identity where applicable.</li>
            <li>Provide account-related support and communication.</li>
            <li>
              Facilitate sharing of savings offers, deals and information through WhatsApp, subject
              to user consent.
            </li>
          </ul>
        </section>

        {/* 4. Google Analytics 4 & Cookie Consent */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-3 shadow-xs">
          <h2 className="text-xl font-black">4. Google Analytics 4 &amp; Consent</h2>
          <p className="text-sm text-slate-700 leading-relaxed">
            Google Analytics 4 (GA4 via <code>gtag.js</code>) is loaded <strong>only</strong>{' '}
            after you click <strong>Accept Analytics</strong> on the consent banner. If you reject
            analytics, GA4 is not loaded and no analytics events are sent.
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            When enabled, GA4 measures page visits and coarse product actions (such as sign-in
            completion, challenge views, challenge starts, goal creation ranges, progress milestones,
            and challenge completion). We never send names, email addresses, mobile numbers, user or
            plan IDs, custom goal titles, or exact saving amounts to Google Analytics.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openPreferences}
              className="inline-flex items-center gap-2 rounded-full bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-extrabold cursor-pointer transition"
            >
              <Cookie className="w-4 h-4 text-amber-400" />
              Manage Cookie &amp; Analytics Preferences
            </button>
            <span className="text-xs font-bold text-slate-600">
              Current setting:{' '}
              {consent === 'accepted'
                ? 'Analytics accepted'
                : consent === 'rejected'
                  ? 'Analytics rejected'
                  : 'Not yet chosen'}
            </span>
          </div>
        </section>

        {/* 5. Data Retention */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-4 shadow-xs">
          <h2 className="text-xl font-black">5. How Long User Data Is Kept</h2>
          <div className="overflow-x-auto rounded-xl border border-[#e5e2d9]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#162032] text-white">
                <tr>
                  <th className="px-4 py-2.5 font-extrabold">Data Category</th>
                  <th className="px-4 py-2.5 font-extrabold">Retention Period</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e2d9]">
                {RETENTION_ROWS.map(([category, period]) => (
                  <tr key={category}>
                    <td className="px-4 py-2.5 font-bold text-[#162032]">{category}</td>
                    <td className="px-4 py-2.5 text-slate-700">{period}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 6. Data Deletion */}
        <section className="bg-white rounded-2xl border border-[#e5e2d9] p-6 space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-amber-700" />
            <h2 className="text-xl font-black">6. How to Request Data Deletion</h2>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            You can request deletion of your personal information by sending an email to{' '}
            <a
              href="mailto:moneysaving4u2000@gmail.com"
              className="inline-flex items-center gap-1 font-bold text-amber-700 underline hover:text-amber-800"
            >
              <Mail className="w-3.5 h-3.5" />
              moneysaving4u2000@gmail.com
            </a>
            .
          </p>
          <p className="text-sm text-slate-700 leading-relaxed">
            Please send the request from your <strong>registered email address</strong> and include
            your <strong>registered mobile number</strong> for verification. Verified deletion
            requests will be processed within <strong>30 days</strong>, subject to applicable legal
            and regulatory requirements.
          </p>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            to={hasSession ? '/dashboard/' : '/login/'}
            className="inline-flex items-center gap-2 rounded-full bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-extrabold transition"
          >
            {hasSession ? 'Go to dashboard' : 'Sign in with Gmail'}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#162032] text-[#162032] hover:bg-slate-100 px-5 py-2.5 text-xs font-bold transition"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
