import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';

const LINKS = [['Home', '#home'], ['Browse Skills', '#skills'], ['How It Works', '#how'], ['About', '#about']];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useAuth();
  return (
    <motion.header initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }} className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Logo />
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map(([l, h]) => <a key={l} href={h} className="text-sm font-medium text-slate-600 hover:text-brand">{l}</a>)}
        </nav>
        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link to="/dashboard" className="btn-primary">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-outline !border-brand !text-brand">Login</Link>
              <Link to="/register" className="btn-primary">Sign Up</Link>
            </>
          )}
        </div>
        <button className="rounded-lg p-2 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-slate-100 md:hidden">
            <div className="flex flex-col gap-3 px-4 py-4">
              {LINKS.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)} className="text-sm font-medium text-slate-700">{l}</a>)}
              <Link to={isAuthenticated ? '/dashboard' : '/login'} className="btn-outline">{isAuthenticated ? 'Dashboard' : 'Login'}</Link>
              {!isAuthenticated && <Link to="/register" className="btn-primary">Sign Up</Link>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
