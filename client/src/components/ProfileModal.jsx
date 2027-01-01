import { useState } from 'react';
import { UserCheck, Mail, Phone, User as UserIcon, X } from 'lucide-react';
import { api } from '../lib/api';
import AccessibleModal from './AccessibleModal';

export default function ProfileModal({ user, blocking, onClose, onSaved }) {
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', {
        name: name.trim(),
        mobile: mobile.trim(),
      });
      onSaved(data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Could not save profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AccessibleModal labelledBy="profile-modal-title" blocking={blocking} onClose={onClose}>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
            <UserCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 id="profile-modal-title" className="text-lg font-black text-[#162032]">
              {blocking ? 'Complete Your Profile' : 'Edit Profile'}
            </h3>
            <p className="text-xs text-slate-600">
              Full profile requires verified Gmail, Name, and Mobile No.
            </p>
          </div>
        </div>
        {!blocking && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile modal"
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 text-xs font-semibold"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="profile-email" className="block text-xs font-bold text-[#162032] mb-1">
            Gmail Address (Verified)
          </label>
          <div className="relative">
            <Mail
              className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="profile-email"
              type="email"
              value={user?.email || ''}
              readOnly
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-700 cursor-not-allowed"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-name" className="block text-xs font-bold text-[#162032] mb-1">
            Full Name *
          </label>
          <div className="relative">
            <UserIcon
              className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-mobile" className="block text-xs font-bold text-[#162032] mb-1">
            Mobile Number (10-digit) *
          </label>
          <div className="relative">
            <Phone
              className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="profile-mobile"
              type="tel"
              required
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g. 9876543210"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm font-medium focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-200"
            />
          </div>
          <p className="text-[11px] text-slate-600 mt-1">
            Used for your profile record &amp; WhatsApp sharing (login is strictly Gmail-only).
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          {!blocking && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 text-xs font-bold cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-5 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : blocking ? 'Save Profile & Continue' : 'Save Changes'}
          </button>
        </div>
      </form>
    </AccessibleModal>
  );
}
