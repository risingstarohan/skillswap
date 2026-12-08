import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Logo from './Logo';
import PageTransition from '../animations/PageTransition';

// Split panel: navy/violet brand side + white form side (matches the reference login/register screens).
export default function AuthShell({ title, subtitle, tagline, children, footer }) {
  return (
    <PageTransition>
      <div className="grid min-h-screen lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
          className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-navy-900 via-[#1e1b4b] to-accent p-10 text-white lg:flex"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/40 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-accent/40 blur-3xl" />
          <Logo light />
          <div className="relative">
            <h2 className="text-4xl font-bold">{title}</h2>
            <p className="mt-3 max-w-sm text-indigo-100">{subtitle}</p>
            <div className="mt-10 flex gap-3">
              {['React', 'Python', 'Design'].map((s, i) => (
                <motion.span key={s} animate={{ y: [0, -8, 0] }} transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut' }} className="rounded-xl bg-white/10 px-4 py-2 text-sm font-semibold backdrop-blur">{s}</motion.span>
              ))}
            </div>
          </div>
          <p className="relative font-serif text-2xl italic text-indigo-100">{tagline}</p>
        </motion.div>
        <div className="flex items-center justify-center bg-slate-50 px-4 py-10 sm:px-8">
          <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="card w-full max-w-md p-6 shadow-lift sm:p-8">
            <div className="mb-6 lg:hidden"><Logo /></div>
            {children}
            {footer && <p className="mt-6 text-center text-sm text-slate-500">{footer}</p>}
            <p className="mt-4 text-center text-xs text-slate-400"><Link to="/" className="hover:text-brand">Back to home</Link></p>
          </motion.div>
        </div>
      </div>
    </PageTransition>
  );
}
