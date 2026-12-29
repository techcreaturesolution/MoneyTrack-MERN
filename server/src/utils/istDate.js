/**
 * Asia/Kolkata (IST, UTC+5:30) date/time helpers for daily streaks and 10:00 PM IST reminders.
 */

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

export function toISTDate(date = new Date()) {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60 * 1000;
  return new Date(utcMs + IST_OFFSET_MS);
}

export function getISTDateKey(date = new Date()) {
  const ist = toISTDate(date);
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, '0');
  const d = String(ist.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getISTTimeHHMM(date = new Date()) {
  const ist = toISTDate(date);
  const hh = String(ist.getHours()).padStart(2, '0');
  const mm = String(ist.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function isOnOrBeforeDeadlineIST(deadlineHHMM = '22:00', date = new Date()) {
  const current = getISTTimeHHMM(date);
  return current <= deadlineHHMM;
}

export function addDaysToDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return dt.toISOString().slice(0, 10);
}
