import { useEffect, useState } from 'react';
import { Bell, Mail, Send, CheckCircle2, Clock, X, Play } from 'lucide-react';
import { api, formatDateTime } from '../lib/api';

export default function ReminderModal({ user, onClose, onSettingsUpdated, onToast }) {
  const [data, setData] = useState(null);
  const [enabled, setEnabled] = useState(user?.reminderSettings?.enabled ?? true);
  const [reminderTimeIST, setReminderTimeIST] = useState(
    user?.reminderSettings?.reminderTimeIST || '21:00'
  );
  const [sendCompletionConfirmation, setSendCompletionConfirmation] = useState(
    user?.reminderSettings?.sendCompletionConfirmation ?? true
  );
  const [busy, setBusy] = useState(false);

  async function loadLogs() {
    try {
      const res = await api.get('/reminders/logs');
      setData(res.data);
      if (res.data.reminderSettings) {
        setEnabled(res.data.reminderSettings.enabled);
        setReminderTimeIST(res.data.reminderSettings.reminderTimeIST || '21:00');
        setSendCompletionConfirmation(res.data.reminderSettings.sendCompletionConfirmation);
      }
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadLogs();
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await api.put('/reminders/settings', {
        enabled,
        reminderTimeIST,
        sendCompletionConfirmation,
      });
      onSettingsUpdated(res.data.reminderSettings);
      onToast('Email reminder settings saved!');
      await loadLogs();
    } catch (err) {
      onToast(err.response?.data?.error || 'Could not update reminder settings.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handleTestEmail() {
    setBusy(true);
    try {
      const res = await api.post('/reminders/test');
      onToast(
        res.data.log.status === 'sent'
          ? `Test email sent to ${user.email}!`
          : 'Test email logged in Dev Preview below (configure SMTP_HOST for live delivery).'
      );
      await loadLogs();
    } catch (err) {
      onToast(err.response?.data?.error || 'Test email failed.', true);
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckNow() {
    setBusy(true);
    try {
      const res = await api.post('/reminders/check-now');
      if (res.data.sent) {
        onToast('10 PM pending reminder dispatched!');
      } else if (res.data.reason === 'already_saved_today') {
        onToast("Already saved today — no pending reminder needed!");
      } else {
        onToast('Reminder already sent for today.');
      }
      await loadLogs();
    } catch (err) {
      onToast(err.response?.data?.error || 'Check failed.', true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#162032]/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-[#e5e2d9] max-w-xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#162032] text-amber-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-[#162032]">
                10:00 PM IST Email Reminders
              </h3>
              <p className="text-xs text-slate-500">
                Sent to <span className="font-bold text-[#162032]">{user?.email}</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Status Banner */}
        {data && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-5">
            <div className="rounded-xl bg-[#f8f7f3] border border-[#e5e2d9] p-3 text-xs">
              <div className="text-slate-500 font-semibold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                IST Clock & Deadline
              </div>
              <div className="font-black text-[#162032] mt-1">
                {data.currentISTDate} · {data.currentISTTime} IST
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {data.isBefore10PMIST ? 'On or before 10:00 PM deadline' : 'Past 10:00 PM IST today'}
              </div>
            </div>
            <div className="rounded-xl bg-[#f8f7f3] border border-[#e5e2d9] p-3 text-xs">
              <div className="text-slate-500 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Today&apos;s Saving Status
              </div>
              <div className="font-black mt-1">
                {data.savedToday ? (
                  <span className="text-emerald-700">Saved Today ✓</span>
                ) : (
                  <span className="text-amber-700">Pending (Save before 10 PM)</span>
                )}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Mail mode: {data.smtpConfigured ? 'Live SMTP' : 'Dev Preview Log'}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3.5 pb-5 border-b border-slate-200">
          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-[#162032]">Enable Daily Email Reminders</div>
              <div className="text-[11px] text-slate-500">
                Notify by email if today&apos;s saving is pending before 10:00 PM IST.
              </div>
            </div>
            <input
              type="checkbox"
              checked={enabled}
              onChange={(e) => setEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#162032]"
            />
          </label>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5 cursor-pointer">
            <div>
              <div className="text-xs font-bold text-[#162032]">
                Send Completion Email (Done on/before 10 PM IST)
              </div>
              <div className="text-[11px] text-slate-500">
                Receive a streak confirmation mail when you log a saving by 10:00 PM IST.
              </div>
            </div>
            <input
              type="checkbox"
              checked={sendCompletionConfirmation}
              onChange={(e) => setSendCompletionConfirmation(e.target.checked)}
              className="w-4 h-4 accent-[#162032]"
            />
          </label>

          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[160px]">
              <label className="block text-xs font-bold text-[#162032] mb-1">
                Reminder Time (IST, max 22:00)
              </label>
              <input
                type="time"
                max="22:00"
                value={reminderTimeIST}
                onChange={(e) => setReminderTimeIST(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-[#162032] hover:bg-[#1f2d45] text-white px-4 py-2.5 text-xs font-bold cursor-pointer disabled:opacity-60"
            >
              Save Settings
            </button>
          </div>
        </form>

        {/* Actions */}
        <div className="flex flex-wrap gap-2 my-4">
          <button
            type="button"
            disabled={busy}
            onClick={handleTestEmail}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 hover:bg-amber-600 text-[#162032] px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            Send Test Email
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleCheckNow}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#162032] text-[#162032] hover:bg-slate-100 px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Run 10 PM Check Now
          </button>
        </div>

        {/* Mail Logs */}
        <div>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" />
            Recent Email Notification Logs
          </h4>
          {!data?.logs?.length ? (
            <p className="text-xs text-slate-500">
              No email logs yet. Complete a saving before 10 PM IST or click &quot;Send Test Email&quot;.
            </p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {data.logs.map((log) => (
                <div
                  key={log._id}
                  className="rounded-xl border border-[#e5e2d9] bg-[#f8f7f3] p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#162032]">{log.subject}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === 'sent'
                          ? 'bg-emerald-100 text-emerald-700'
                          : log.status === 'dev_preview'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 whitespace-pre-line">
                    {log.bodyText}
                  </p>
                  <div className="text-[10px] text-slate-400 mt-1">
                    {formatDateTime(log.createdAt)} · To: {log.email}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
