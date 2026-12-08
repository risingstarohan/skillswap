import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, User } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Avatar from '../components/Avatar';
import PageTransition from '../animations/PageTransition';
import { useAuth } from '../context/AuthContext';
import { useNotificationCount } from '../context/NotificationContext';

export default function DashboardLayout({ admin = false }) {
  const outlet = useOutlet();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout } = useAuth();
  const { unread, refreshUnread } = useNotificationCount();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  const menuRef = useRef(null);

  useEffect(() => { setDrawer(false); setMenu(false); }, [location.pathname]);
  useEffect(() => { if (!admin) refreshUnread(); }, [location.pathname, admin, refreshUnread]);
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const h = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) setMenu(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) navigate(`/browse?q=${encodeURIComponent(q.trim())}`);
  };

  const goto = (to) => { setMenu(false); navigate(to); };

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block"><Sidebar admin={admin} /></aside>

      <AnimatePresence>
        {drawer && (
          <>
            <motion.div key="bg" className="fixed inset-0 z-40 bg-navy-900/50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} />
            <motion.aside key="drawer" className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] lg:hidden" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'tween', duration: 0.25 }}>
              <Sidebar admin={admin} onNavigate={() => setDrawer(false)} onClose={() => setDrawer(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <button className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={22} /></button>
          <form onSubmit={submit} className="relative max-w-md flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search skills, students..." className="input !bg-slate-50 !pl-9" aria-label="Search" />
          </form>
          <div className="ml-auto flex items-center gap-2">
            {!admin && (
              <Link to="/notifications" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100" aria-label="Notifications">
                <Bell size={20} />
                {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread > 9 ? '9+' : unread}</span>}
              </Link>
            )}
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-100" aria-haspopup="menu" aria-expanded={menu}>
                <Avatar name={user?.fullName} src={profile?.profilePictureUrl} size={34} />
                <span className="hidden text-sm font-semibold text-navy-900 sm:block">{user?.fullName?.split(' ')[0]}</span>
                <motion.span animate={{ rotate: menu ? 180 : 0 }}><ChevronDown size={16} className="text-slate-400" /></motion.span>
              </button>
              <AnimatePresence>
                {menu && (
                  <motion.div role="menu" initial={{ opacity: 0, y: -8, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.96 }} transition={{ duration: 0.15 }} className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-slate-100 bg-white p-1.5 shadow-lift">
                    <div className="border-b border-slate-100 px-3 py-2">
                      <p className="truncate text-sm font-semibold text-navy-900">{user?.fullName}</p>
                      <p className="truncate text-xs text-slate-500">{user?.email}</p>
                    </div>
                    {!admin && <MenuItem icon={User} label="My Profile" onClick={() => goto('/profile')} />}
                    {!admin && <MenuItem icon={Settings} label="Settings" onClick={() => goto('/settings')} />}
                    <MenuItem icon={LogOut} label="Logout" onClick={() => { setMenu(false); logout(); navigate('/login'); }} danger />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <PageTransition key={location.pathname}>{outlet}</PageTransition>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

function MenuItem({ icon: Icon, label, onClick, danger }) {
  return (
    <button role="menuitem" onClick={onClick} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-slate-50 ${danger ? 'text-red-600' : 'text-slate-700'}`}>
      <Icon size={16} /> {label}
    </button>
  );
}
