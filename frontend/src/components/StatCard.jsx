import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import useReduce from '../hooks/useReduce';

export function CountUp({ value = 0, decimals = 0, suffix = '', duration = 1.2 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReduce();
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduce) { setN(value); return undefined; }
    const c = animate(0, Number(value) || 0, { duration, ease: 'easeOut', onUpdate: setN });
    return () => c.stop();
  }, [inView, value, reduce, duration]);

  return <span ref={ref}>{Number(n).toFixed(decimals)}{suffix}</span>;
}

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  red: 'bg-red-50 text-red-500',
  blue: 'bg-blue-50 text-blue-600',
  amber: 'bg-amber-50 text-amber-500',
  green: 'bg-green-50 text-green-600',
  violet: 'bg-violet-50 text-violet-600',
};

export default function StatCard({ icon: Icon, label, value, decimals = 0, suffix = '', tone = 'indigo', index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0, transition: { delay: index * 0.08, duration: 0.5 } }}
      whileHover={{ y: -4 }}
      className="card p-5 transition-shadow hover:shadow-lift"
    >
      {Icon && <span className={`mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${TONES[tone]}`}><Icon size={22} /></span>}
      <p className="text-3xl font-bold text-navy-900"><CountUp value={value} decimals={decimals} suffix={suffix} /></p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </motion.div>
  );
}
