import { motion } from 'framer-motion';
import { ArrowLeftRight, CalendarDays, Info, Star } from 'lucide-react';
import { timeAgo } from '../utils/format';

const ICONS = {
  REQUEST: [ArrowLeftRight, 'bg-indigo-50 text-indigo-600'],
  SESSION: [CalendarDays, 'bg-amber-50 text-amber-600'],
  REVIEW: [Star, 'bg-green-50 text-green-600'],
  SYSTEM: [Info, 'bg-slate-100 text-slate-600'],
};

export default function NotificationItem({ notification: n, index = 0, onRead }) {
  const [Icon, tone] = ICONS[n.type] || ICONS.SYSTEM;
  return (
    <motion.button
      layout
      type="button"
      onClick={() => !n.read && onRead?.(n)}
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0, transition: { delay: Math.min(index, 12) * 0.04 } }}
      exit={{ opacity: 0 }}
      whileHover={{ x: 3 }}
      className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors ${n.read ? 'border-slate-100 bg-white' : 'border-indigo-100 bg-indigo-50/50'}`}
    >
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm text-navy-900 ${n.read ? 'font-medium' : 'font-semibold'}`}>{n.title}</p>
        <p className="mt-0.5 text-sm text-slate-500">{n.message}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-xs text-slate-400">{timeAgo(n.createdAt)}</span>
        {!n.read && <span className="h-2.5 w-2.5 rounded-full bg-brand" aria-label="Unread" />}
      </div>
    </motion.button>
  );
}
