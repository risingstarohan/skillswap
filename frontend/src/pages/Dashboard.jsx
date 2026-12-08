import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftRight, BookOpen, CalendarDays, Search, Star, Users, Bell, Clock, Inbox } from 'lucide-react';
import StatCard from '../components/StatCard';
import { SkeletonStats, SkeletonList } from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import Reveal from '../animations/Reveal';
import useFetch from '../hooks/useFetch';
import { useAuth } from '../context/AuthContext';
import * as dashboard from '../services/dashboard';
import { timeAgo } from '../utils/format';

const QUICK = [
  { to: '/browse', label: 'Browse Skills', icon: Search, tone: 'bg-indigo-50 text-indigo-600' },
  { to: '/matches', label: 'Find Matches', icon: Users, tone: 'bg-violet-50 text-violet-600' },
  { to: '/my-skills', label: 'Manage My Skills', icon: BookOpen, tone: 'bg-blue-50 text-blue-600' },
  { to: '/sessions', label: 'My Sessions', icon: CalendarDays, tone: 'bg-green-50 text-green-600' },
];

const TYPE_ICON = { REQUEST: ArrowLeftRight, SESSION: CalendarDays, REVIEW: Star, SYSTEM: Bell };

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading } = useFetch(() => dashboard.get(), []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative overflow-hidden rounded-xl2 bg-gradient-to-r from-brand to-accent p-6 text-white shadow-lift sm:p-8"
      >
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10" />
        <h1 className="text-2xl font-bold sm:text-3xl">Welcome back, {user?.fullName?.split(' ')[0]}! <motion.span className="inline-block origin-bottom-right" animate={{ rotate: [0, 20, -8, 20, 0] }} transition={{ duration: 1.6, delay: 0.5 }}>👋</motion.span></h1>
        <p className="mt-1 text-indigo-100">Keep learning, keep growing. Here&apos;s what&apos;s happening with your skills.</p>
      </motion.div>

      {loading || !data ? <SkeletonStats /> : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard index={0} icon={BookOpen} label="Total Skills" value={data.totalSkills ?? 0} tone="blue" />
          <StatCard index={1} icon={Inbox} label="Pending Requests" value={data.pendingRequests ?? 0} tone="red" />
          <StatCard index={2} icon={CalendarDays} label="Upcoming Sessions" value={data.upcomingSessions ?? 0} tone="green" />
          <StatCard index={3} icon={Star} label="Your Rating" value={data.averageRating ?? 0} decimals={1} tone="amber" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Reveal direction="right" className="lg:col-span-2">
          <section className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-navy-900">Recent Activity</h2>
              <Link to="/notifications" className="text-sm font-medium text-brand">View all</Link>
            </div>
            {loading ? <SkeletonList count={3} /> : !data?.recentActivity?.length ? (
              <EmptyState title="No activity yet" text="Send an exchange request to get things moving." />
            ) : (
              <ul className="divide-y divide-slate-100">
                {data.recentActivity.map((n, i) => {
                  const Icon = TYPE_ICON[n.type] || Bell;
                  return (
                    <motion.li key={n.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.07 }} className="flex items-start gap-3 py-3">
                      <span className="mt-0.5 rounded-lg bg-brand-light p-2 text-brand"><Icon size={16} /></span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-sm ${n.read ? 'text-slate-600' : 'font-semibold text-navy-900'}`}>{n.title}</p>
                        <p className="truncate text-xs text-slate-500">{n.message}</p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1 text-xs text-slate-400"><Clock size={12} />{timeAgo(n.createdAt)}</span>
                    </motion.li>
                  );
                })}
              </ul>
            )}
          </section>
        </Reveal>

        <Reveal direction="left">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold text-navy-900">Quick Links</h2>
            <div className="space-y-2">
              {QUICK.map((q) => (
                <motion.div key={q.to} whileHover={{ x: 4 }}>
                  <Link to={q.to} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 text-sm font-medium text-slate-700 hover:border-brand/30 hover:bg-brand-light/50">
                    <span className={`rounded-lg p-2 ${q.tone}`}><q.icon size={16} /></span>{q.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
