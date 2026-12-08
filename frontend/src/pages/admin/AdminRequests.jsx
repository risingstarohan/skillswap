import { motion } from 'framer-motion';
import { ArrowLeftRight } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import { Skeleton } from '../../components/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import * as admin from '../../services/admin';
import { formatDate } from '../../utils/format';

const Person = ({ u }) => (
  <div className="flex items-center gap-2"><Avatar name={u?.fullName} src={u?.profilePictureUrl} size={28} /><span className="text-navy-900">{u?.fullName || '-'}</span></div>
);

export default function AdminRequests() {
  const { data, loading } = useFetch(() => admin.requests(), []);
  const list = data || [];
  return (
    <div>
      <PageHeader title="Exchange Requests" subtitle="All skill exchange requests on the platform." />
      {loading ? (
        <div className="card space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={ArrowLeftRight} title="No requests" text="Exchange requests will appear here." />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="px-4 py-3">Sender</th><th className="px-4 py-3">Receiver</th><th className="px-4 py-3">Offers</th><th className="px-4 py-3">Wants</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody>
              {list.map((r, i) => (
                <motion.tr key={r.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 12) * 0.04 } }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3"><Person u={r.sender} /></td>
                  <td className="px-4 py-3"><Person u={r.receiver} /></td>
                  <td className="px-4 py-3 text-slate-600">{r.offeredSkill?.name}</td>
                  <td className="px-4 py-3 text-slate-600">{r.wantedSkill?.name}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(r.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
