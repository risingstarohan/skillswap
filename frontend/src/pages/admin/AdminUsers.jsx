import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShieldCheck, ShieldOff, Users } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import Avatar from '../../components/Avatar';
import EmptyState from '../../components/EmptyState';
import { Skeleton } from '../../components/LoadingSkeleton';
import useFetch from '../../hooks/useFetch';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import * as admin from '../../services/admin';
import { errorMessage, formatDate } from '../../utils/format';

export default function AdminUsers() {
  const toast = useToast();
  const { user: me } = useAuth();
  const { data, loading, reload } = useFetch(() => admin.users(), []);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const all = data || [];
    return t ? all.filter((u) => `${u.fullName} ${u.email} ${u.role}`.toLowerCase().includes(t)) : all;
  }, [data, q]);

  const toggle = async (u) => {
    const status = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    setBusy(u.id);
    try {
      await admin.setUserStatus(u.id, status);
      toast.success(`${u.fullName} ${status === 'ACTIVE' ? 'activated' : 'suspended'}`);
      await reload(true);
    } catch (e) { toast.error(errorMessage(e)); } finally { setBusy(null); }
  };

  return (
    <div>
      <PageHeader title="Users" subtitle="Search, suspend or re-activate accounts." />
      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input !pl-9" placeholder="Search name, email or role" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {loading ? (
        <div className="card space-y-3 p-5">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-9 w-full" />)}</div>
      ) : list.length === 0 ? (
        <EmptyState icon={Users} title="No users found" text={q ? 'Try a different search.' : 'No users registered yet.'} />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
              <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Action</th></tr>
            </thead>
            <tbody>
              {list.map((u, i) => (
                <motion.tr key={u.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i, 12) * 0.04 } }} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                  <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={u.fullName} size={34} /><span className="font-medium text-navy-900">{u.fullName}</span></div></td>
                  <td className="px-4 py-3 text-slate-600">{u.email}</td>
                  <td className="px-4 py-3 text-slate-600">{u.role}</td>
                  <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-right">
                    {u.status === 'ACTIVE' ? (
                      <button disabled={busy === u.id || u.id === me?.id} onClick={() => toggle(u)} className="btn-outline !px-3 !py-1.5 text-xs disabled:opacity-50"><ShieldOff size={14} />Suspend</button>
                    ) : (
                      <button disabled={busy === u.id} onClick={() => toggle(u)} className="btn-primary !px-3 !py-1.5 text-xs disabled:opacity-50"><ShieldCheck size={14} />Activate</button>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
