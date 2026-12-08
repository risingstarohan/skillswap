import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeftRight, CalendarClock, GraduationCap, Users } from 'lucide-react';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import { Skeleton, SkeletonStats } from '../components/LoadingSkeleton';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import * as admin from '../services/admin';
import { formatDate } from '../utils/format';

const row = (i) => ({ initial: { opacity: 0, x: -16 }, animate: { opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.05 } } });

export default function AdminDashboard() {
  const { data, loading } = useFetch(() => admin.dashboard(), []);
  const recent = data?.recentUsers || [];

  return (
    <div>
      <PageHeader title="Admin Dashboard" subtitle="Platform overview at a glance." />
      {loading ? <SkeletonStats count={5} /> : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
          <StatCard index={0} icon={Users} label="Total Students" value={data?.totalStudents ?? 0} tone="indigo" />
          <StatCard index={1} icon={GraduationCap} label="Total Skills" value={data?.totalSkills ?? 0} tone="blue" />
          <StatCard index={2} icon={ArrowLeftRight} label="Exchange Requests" value={data?.totalExchangeRequests ?? 0} tone="violet" />
          <StatCard index={3} icon={CalendarClock} label="Active Sessions" value={data?.activeSessions ?? 0} tone="green" />
          <StatCard index={4} icon={AlertTriangle} label="Open Reports" value={data?.openReports ?? 0} tone="red" />
        </div>
      )}

      <Reveal className="mt-8">
        <h2 className="mb-3 text-lg font-semibold text-navy-900">Recent Users</h2>
        {loading ? (
          <div className="card space-y-3 p-5">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
        ) : recent.length === 0 ? (
          <EmptyState icon={Users} title="No users yet" text="New sign-ups will appear here." />
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                <tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th></tr>
              </thead>
              <tbody>
                {recent.map((u, i) => (
                  <motion.tr key={u.id} {...row(i)} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><Avatar name={u.fullName} size={34} /><span className="font-medium text-navy-900">{u.fullName}</span></div></td>
                    <td className="px-4 py-3 text-slate-600">{u.email}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Reveal>
    </div>
  );
}
