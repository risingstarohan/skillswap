export function errorMessage(err, fallback = 'Something went wrong. Please try again.') {
  return err?.response?.data?.message || (err?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Is the backend running?' : err?.message) || fallback;
}

export function fieldErrors(err) {
  return err?.response?.data?.errors || {};
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

export function formatYear(y) {
  if (y === null || y === undefined || y === '') return '';
  if (/^\d+$/.test(String(y))) {
    const n = Number(y);
    const s = ['th', 'st', 'nd', 'rd'];
    const v = n % 100;
    return `${n}${s[(v - 20) % 10] || s[v] || s[0]} Year`;
  }
  return String(y);
}

export function formatDate(iso, opts = { day: 'numeric', month: 'short', year: 'numeric' }) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString(undefined, opts);
}

export function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatRange(start, end) {
  return `${formatDate(start, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}, ${formatTime(start)} - ${formatTime(end)}`;
}

export function timeAgo(iso) {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} hr ago`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} d ago`;
  return formatDate(iso);
}

export const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// session times are local datetimes "yyyy-MM-ddTHH:mm:ss"
export const sessionDateKey = (s) => (s?.scheduledStart ? s.scheduledStart.slice(0, 10) : '');
export const splitDateTime = (s) => ({ date: s ? s.slice(0, 10) : '', time: s ? s.slice(11, 16) : '' });

export const STATUS_STYLES = {
  LIVE: 'bg-red-50 text-red-700 ring-red-300 font-semibold animate-pulse',
  PENDING: 'bg-amber-50 text-amber-700 ring-amber-200',
  PROPOSED: 'bg-amber-50 text-amber-700 ring-amber-200',
  OPEN: 'bg-amber-50 text-amber-700 ring-amber-200',
  IN_REVIEW: 'bg-blue-50 text-blue-700 ring-blue-200',
  ACCEPTED: 'bg-green-50 text-green-700 ring-green-200',
  UPCOMING: 'bg-blue-50 text-blue-700 ring-blue-200',
  ACTIVE: 'bg-green-50 text-green-700 ring-green-200',
  RESOLVED: 'bg-green-50 text-green-700 ring-green-200',
  COMPLETED: 'bg-green-50 text-green-700 ring-green-200',
  REJECTED: 'bg-red-50 text-red-700 ring-red-200',
  CANCELLED: 'bg-red-50 text-red-700 ring-red-200',
  SUSPENDED: 'bg-red-50 text-red-700 ring-red-200',
  DISMISSED: 'bg-slate-100 text-slate-600 ring-slate-200',
  ONLINE: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  OFFLINE: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];
export const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
export const cap = (s = '') => s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ');
