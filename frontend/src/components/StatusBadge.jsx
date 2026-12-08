import { STATUS_STYLES, cap } from '../utils/format';

export default function StatusBadge({ status, label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
      {label || cap(status || '')}
    </span>
  );
}
