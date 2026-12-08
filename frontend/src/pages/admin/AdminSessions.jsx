import { motion } from 'framer-motion';
import { CalendarClock } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { Skeleton } from '../../components/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import * as admin from '../../services/admin';
import { formatRange } from '../../utils/format';

export default function AdminSessions() {
  const { data, loading } = useFetch(() => admin.sessions(), []);
  const list = data || [];
  return (
    <div>
      <PageHeader title="Sessions" subtitle="All learning sessions on the platform." />
      {loading ? (
        <div className="card space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={CalendarClock} title="No sessions" text="Scheduled sessions will appear here." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="px-4 py-3">Title</th><th className="px-4 py-3">Participants</th><th className="px-4 py-3">Skills</th><th className="px-4 py-3">When</th><th className="px-4 py-3">Mode</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody>
              {list.map((s, i) => (
                <motion.tr key={s.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 12) * 0.04 } }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3 font-medium text-navy-900">{s.title}</td>
                  <td className="px-4 py-3 text-slate-600">{s.proposedBy?.fullName} &amp; {s.partner?.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{s.skillSummary}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-500">{formatRange(s.scheduledStart, s.scheduledEnd)}</td>
                  <td className="px-4 py-3"><StatusBadge status={s.mode} /></td>
                  <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
