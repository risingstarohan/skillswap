import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const STYLE = {
  success: { icon: CheckCircle2, cls: 'text-green-600', bar: 'bg-green-500' },
  error: { icon: XCircle, cls: 'text-red-600', bar: 'bg-red-500' },
  info: { icon: Info, cls: 'text-blue-600', bar: 'bg-blue-500' },
};

export default function Toast({ toasts, onDismiss }) {
  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const s = STYLE[t.type] || STYLE.info;
          const Icon = s.icon;
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 80, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.95, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="pointer-events-auto relative flex items-start gap-3 overflow-hidden rounded-xl border border-slate-100 bg-white p-4 pl-5 shadow-xl"
              role="status"
            >
              <span className={`absolute inset-y-0 left-0 w-1 ${s.bar}`} />
              <Icon size={20} className={`mt-0.5 shrink-0 ${s.cls}`} />
              <p className="flex-1 text-sm text-slate-700">{t.message}</p>
              <button onClick={() => onDismiss(t.id)} className="text-slate-400 hover:text-slate-600" aria-label="Dismiss"><X size={16} /></button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
