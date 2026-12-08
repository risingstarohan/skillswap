import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Search, BookOpen, Users, ArrowLeftRight, CalendarDays, Star, Bell, User, Settings, LogOut,
  ShieldCheck, Layers, Flag, X,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { useNotificationCount } from '../context/NotificationContext';

const STUDENT_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/browse', label: 'Browse Skills', icon: Search },
  { to: '/my-skills', label: 'My Skills', icon: BookOpen },
  { to: '/matches', label: 'Skill Matches', icon: Users },
  { to: '/requests', label: 'Exchange Requests', icon: ArrowLeftRight },
  { to: '/sessions', label: 'Sessions', icon: CalendarDays },
  { to: '/reviews', label: 'Reviews', icon: Star },
  { to: '/notifications', label: 'Notifications', icon: Bell, badge: true },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ADMIN_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/skills', label: 'Skills', icon: Layers },
  { to: '/admin/requests', label: 'Exchange Requests', icon: ArrowLeftRight },
  { to: '/admin/sessions', label: 'Sessions', icon: CalendarDays },
  { to: '/admin/reports', label: 'Reports', icon: Flag },
];

export default function Sidebar({ admin = false, onNavigate, onClose }) {
  const { logout, user } = useAuth();
  const { unread } = useNotificationCount();
  const { pathname } = useLocation();
  const items = admin ? ADMIN_ITEMS : STUDENT_ITEMS;

  const isActive = (it) => {
    if (it.to === '/profile') return pathname === '/profile' || pathname === '/profile/edit' || pathname === `/students/${user?.id}`;
    if (it.end) return pathname === it.to;
    return pathname === it.to || pathname.startsWith(`${it.to}/`);
  };

  return (
    <div className="flex h-full w-full flex-col bg-navy-900 px-3 py-5 text-slate-300">
      <div className="mb-6 flex items-center justify-between px-2">
        {admin ? (
          <span className="flex items-center gap-2 text-xl font-bold text-white">
            <ShieldCheck className="text-indigo-400" /> Admin
          </span>
        ) : (
          <Logo to="/dashboard" light />
        )}
        {onClose && (
          <button onClick={onClose} aria-label="Close menu" className="rounded-lg p-1 text-slate-400 hover:bg-white/10 lg:hidden"><X size={20} /></button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto" aria-label="Main">
        {items.map((it, i) => {
          const active = isActive(it);
          const Icon = it.icon;
          return (
            <motion.div key={it.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.35 }}>
              <NavLink
                to={it.to}
                onClick={onNavigate}
                className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? 'text-white' : 'hover:bg-white/5 hover:text-white'}`}
              >
                {active && (
                  <motion.span layoutId={admin ? 'pill-admin' : 'pill'} className="absolute inset-0 rounded-lg bg-brand shadow-lg shadow-brand/30" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <Icon size={18} className="relative z-10" />
                <span className="relative z-10 flex-1">{it.label}</span>
                {it.badge && unread > 0 && (
                  <motion.span key={unread} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="relative z-10 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-bold text-white">
                    {unread > 99 ? '99+' : unread}
                  </motion.span>
                )}
              </NavLink>
            </motion.div>
          );
        })}
      </nav>

      <button onClick={logout} className="mt-3 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-white">
        <LogOut size={18} /> Logout
      </button>
    </div>
  );
}
