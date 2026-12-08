import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StarRating({ value = 0, onChange, size = 16, className = '' }) {
  const interactive = typeof onChange === 'function';
  return (
    <span className={`inline-flex items-center gap-0.5 ${className}`} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        const star = <Star size={size} className={filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'} />;
        return interactive ? (
          <motion.button key={n} type="button" whileHover={{ scale: 1.2 }} whileTap={{ scale: 0.9 }} onClick={() => onChange(n)} aria-label={`${n} star${n > 1 ? 's' : ''}`}>
            {star}
          </motion.button>
        ) : (
          <span key={n}>{star}</span>
        );
      })}
    </span>
  );
}
